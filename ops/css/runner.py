import argparse
from contextlib import closing
from datetime import date,datetime,time,timedelta,timezone
import json
import os
from pathlib import Path
import sys
import time as elapsed

import local
local.require_mode()
sys.path.insert(0,str(local.WRITER/'backend'))
sys.addaudithook(local.deny_network)
# Production-compatible schema and role contracts on a socket-only test cluster.
# No production DSN is ever constructed by this process.
os.environ['SYNC_V3_DEPLOYMENT']='production'
from universe import Season
from sync_v3.current_worker import verify_target
from sync_v3.cycle import run_cycle


def synchronize(worker,season,day,morning):
    now=datetime.combine(day,time(12),timezone.utc)
    if day<morning: now+=timedelta(hours=11,minutes=59)
    # Product schedule predecessor lookup is bound to a receipt's exact instant.
    # A frozen date must still order distinct fetches, including after restart.
    with worker,worker.cursor() as q:
        q.execute('select max(received_at) from candidate.fetches where received_at>=%s and received_at<%s',
                  (now,now+timedelta(minutes=1)))
        last=q.fetchone()[0]
    tick=last or now
    def clock():
        nonlocal tick
        tick+=timedelta(microseconds=1)
        return tick
    def source(endpoint,params):
        return season.fetch(endpoint,params,min(day+timedelta(days=1),morning))
    total=0
    while True:
        batch=run_cycle(worker,day,source,clock=clock,max_jobs=256,competition=True,active_roster_profiles=day>=morning-timedelta(days=1))
        failed=[r for r in batch if r[1]!='received']
        if failed:
            with worker,worker.cursor() as q:
                q.execute('select f.endpoint,f.parameters,f.outcome,coalesce(r.reason,f.reason) from candidate.fetches f left join candidate.refusals r on r.source_id=f.id where f.id=any(%s)',([v[0] for v in failed],))
                raise ValueError(str(q.fetchall()[:5]))
        total+=len(batch)
        if len(batch)<256: return total


LINE_FIELDS={
    'pitches_thrown':'numberOfPitches','batters_faced':'battersFaced','hits_allowed':'hits',
    'home_runs_allowed':'homeRuns','runs_allowed':'runs','earned_runs':'earnedRuns','walks':'baseOnBalls',
    'strikeouts':'strikeOuts','balls':'balls','strikes':'strikes','games_finished':'gamesFinished',
    'games_started':'gamesStarted','win':'wins','loss':'losses','save':'saves','hold':'holds',
    'blown_save':'blownSaves','wild_pitches':'wildPitches','hit_batters':'hitBatsmen',
    'inherited_runners':'inheritedRunners','inherited_runners_scored':'inheritedRunnersScored',
    'save_situation':'saveOpportunities',
}


def verify(worker,season,morning):
    expected={}
    for offset in range((morning-season.opening).days):
        day=season.opening+timedelta(days=offset)
        for spec in season.slate(day):
            for side,staff in season.box(day,spec)['teams'].items():
                for ordinal,p in enumerate(staff['players'].values()):
                    line=p['stats']['pitching']
                    full,part=line['inningsPitched'].split('.')
                    opponent=spec[2] if side=='home' else spec[1]
                    expected[(spec[0],p['person']['id'])]=(staff['team']['id'],opponent,side,str(day),
                        ordinal+1,ordinal==0,3*int(full)+int(part),*(line.get(k) for k in LINE_FIELDS.values()))
    with worker,worker.cursor() as q:
        q.execute("""select distinct on(identity) identity,facts from candidate.revisions
                     where domain='final' and (facts->0->>'game_date') between %s and %s
                     order by identity,revision desc""",(str(season.opening),str(morning-timedelta(days=1))))
        actual={}
        for game,facts in q:
            for p in facts:
                key=int(game),p['pitcher_mlb_id']
                if key in actual: raise ValueError(f'duplicate {key}')
                actual[key]=(p['team_id'],p['opponent_team_id'],p['side'],p['game_date'],p['appearance_order'],
                             p['is_starter'],p['outs_recorded'],*(p[k] for k in LINE_FIELDS))
        if expected!=actual:
            bad=next(k for k in sorted(expected.keys()|actual.keys()) if actual.get(k)!=expected.get(k))
            raise ValueError(f'appearance {bad}: expected {expected.get(bad)}, observed {actual.get(bad)}')
        q.execute("""select distinct on(identity) facts from candidate.revisions where domain='roster'
                    and facts->>'represented'=%s order by identity,revision desc""",(str(morning),))
        roster={(r['team'],r['type']):{p['id'] for p in r['members']} for r, in q}
        staff=set()
        for team in season.clubs:
            members=season.members(team,morning)
            for kind in ['active','40Man']:
                wanted={r['person']['id'] for active,r in members if active or kind=='40Man'}
                if roster.get((team,kind))!=wanted: raise ValueError(f'roster mismatch {team}/{kind}')
            staff.update(r['person']['id'] for active,r in members if active and r['position']['code']=='1')
        q.execute("""select count(*) from candidate.revisions r left join candidate.fetches f on f.id=r.source_id
                     where f.id is null or f.outcome<>'received'""")
        if q.fetchone()[0]:raise ValueError('canonical revision without a received source')
    return dict(teams=len(roster)//2,active_pitchers=len(staff),appearances=len(actual),
                games=len({k[0] for k in actual}),roster_observations=len(roster))


def main():
    p=argparse.ArgumentParser();p.add_argument('action',choices=['init','sync','next-day','test','reset','start','delivery-check','facts','fixtures','offseason','retry','roster-witness'])
    p.add_argument('--seed',type=int,default=17);p.add_argument('--opening',type=date.fromisoformat,default=date(2026,6,1))
    p.add_argument('--days',type=int,default=14,help='History before the first morning (minimum 14)')
    p.add_argument('--morning',type=date.fromisoformat,help='Represented morning for read-only facts')
    args=p.parse_args()
    if args.morning and args.action not in ('facts','roster-witness'): p.error('--morning applies only to read-only comparisons')
    if args.days<14: p.error('The workload demonstration requires at least fourteen completed days')
    if args.action=='offseason':
        from offseason import verify as verify_offseason
        print(json.dumps(verify_offseason(Season(args.seed,args.opening)),indent=2))
        return
    if args.action=='fixtures':
        from scenarios import check
        print(json.dumps(check(Season(args.seed,args.opening)),indent=2))
        return
    if args.action=='test':
        from qualify import run
        return run(args)
    if args.action=='init':
        local.initialize(args.seed,args.opening,args.days)
        os.environ.update(DATABASE_URL=local.url('baseballos_product_api'),TEST_DATABASE_URL=local.url('baseballos_product_api'))
        from handoff import bootstrap
        bootstrap(args.opening)
        return
    doc=local.configuration()
    if args.action=='reset':
        with closing(local.connect()) as owner, owner.cursor() as q:
            q.execute('select system_identifier::text from pg_control_system()')
            if q.fetchone()[0]!=doc['cluster']: raise ValueError('Live disposable cluster mismatch')
        local.pg('pg_ctl','-D',local.STATE/'pg','-m','fast','-w','stop')
        import shutil
        shutil.rmtree(local.STATE)
        return
    os.environ.update(DATABASE_URL=local.url('baseballos_product_api'),TEST_DATABASE_URL=local.url('baseballos_product_api'))
    if args.action=='delivery-check':
        from reconcile import public_changes
        run=json.loads((local.STATE/'report.json').read_text())
        result=public_changes(run['publication']['snapshot'],f'http://127.0.0.1:{local.HTTP_PORT}')
        print(json.dumps(result,indent=2))
        (local.STATE/'public-what-changed.json').write_text(json.dumps(result,indent=2)+'\n')
        if result['failed']: raise SystemExit(1)
        return
    if args.action=='start':
        import serve
        return serve.start(doc)
    season=Season(doc['seed'],date.fromisoformat(doc['opening']))
    from sync_v3.discovery import calendar_requests
    clock=local.STATE/'morning'
    morning=date.fromisoformat(clock.read_text()) if clock.exists() else season.opening+timedelta(days=doc.get('days',14))
    if args.morning: morning=args.morning
    if args.action=='roster-witness':
        from roster_witness import compare
        print(json.dumps(compare(morning),indent=2))
        return
    if args.action=='next-day': morning+=timedelta(days=1)
    start=elapsed.monotonic()
    report=dict(application=local.revision(local.ROOT),writer=local.REVISION,seed=doc['seed'],morning=str(morning),
                opening=doc['opening'],checks={})
    try:
        from scenarios import check
        report['fixture_checks']=check(season)
        with closing(local.connect('sync_v3_worker')) as worker:
            verify_target(worker)
            report['checks']['isolation_and_worker_admission']='passed'
            if args.action=='facts':
                from reconcile import splits,workloads,team_states
                report['population']=verify(worker,season,morning)
                report['team_game_splits']=splits(season,morning)
                report['workloads']=workloads(worker,season,morning)
                return
            first=morning if clock.exists() else season.opening
            if not clock.exists() and args.action!='retry':
                from sync_v3.staging_publication_target import acquire_window_source
                # Thirty-day windows include authoritative, empty pre-opening dates.
                class LocalSource:
                    def _get(self, endpoint, params=None, **kwargs):
                        return season.fetch(endpoint,params or {},morning)
                for offset in range(1,17):
                    represented=season.opening-timedelta(days=offset)
                    req=calendar_requests(represented)[0]
                    acquire_window_source(worker,LocalSource(),represented,req.endpoint,req.params())
            if args.action=='next-day':first=morning-timedelta(days=1)
            for i in range(0 if args.action=='retry' else (morning-first).days+1):
                day=first+timedelta(days=i)
                synchronize(worker,season,day,morning)
            report['population']=verify(worker,season,morning)
            report['checks']['source_and_canonical_pitching_lines']='passed'
            from delivery import publish
            publish(season,morning,report)
            from reconcile import splits,workloads,team_states
            report['team_game_splits']=splits(season,morning)
            report['workloads']=workloads(worker,season,morning)
            report['team_states']=team_states(worker,season,morning)
            clock.write_text(str(morning))
    except Exception as e:
        report['failure']=f'{type(e).__name__}: {e}'
        raise
    finally:
        report['seconds']=round(elapsed.monotonic()-start,2)
        (local.STATE/('facts.json' if args.action=='facts' else 'report.json')).write_text(json.dumps(report,indent=2)+'\n')
        print(json.dumps(report,indent=2),flush=True)

if __name__=='__main__':main()
