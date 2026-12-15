"""Check product splits by game and fielding side against ordered source lines."""
from datetime import timedelta
from contextlib import closing
import local


def splits(season,morning):
    wanted={}
    for n in range((morning-season.opening).days):
        day=season.opening+timedelta(days=n)
        for spec in season.slate(day):
            for side in season.box(day,spec)['teams'].values():
                ids=side['pitchers']
                lines=[side['players'][f'ID{pid}']['stats']['pitching'] for pid in ids]
                def outs(line):
                    full,partial=line['inningsPitched'].split('.')
                    return 3*int(full)+int(partial)
                wanted[spec[0],side['team']['id']]=(ids[0],outs(lines[0]),sum(map(outs,lines[1:])),
                    lines[0]['numberOfPitches'],sum(r['numberOfPitches'] for r in lines[1:]),
                    sum(r['battersFaced'] for r in lines),len(ids)-1)
    with closing(local.connect('baseballos_product_api')) as c,c.cursor() as q:
        q.execute("""select mlb_game_pk,team_id,starter_mlb_id,starter_outs_recorded,bullpen_outs_recorded,
                     starter_pitches_thrown,bullpen_pitches_thrown,total_team_batters_faced,relievers_used_count
                     from team_game_pitching_splits where game_date >= %s and game_date < %s""",(season.opening,morning))
        actual={}
        for pk,club,*fields in q:
            if (pk,club) in actual: raise AssertionError(f'Duplicate split {pk}/{club}')
            actual[pk,club]=tuple(fields)
    for key in sorted(wanted.keys() | actual.keys()):
        if wanted.get(key)!=actual.get(key):
            raise AssertionError(f'Split {key}: expected {wanted.get(key)}, observed {actual.get(key)}')
    return dict(expected=len(wanted),matched=len(actual),fields_per_split=7)


def workloads(worker,season,morning):
    """Compare dated relief totals, date of last relief appearance and season usage."""
    through=morning-timedelta(days=1)
    history=season.logs(through)
    pitchers={row['person']['id'] for club in season.clubs for active,row in season.members(club,morning)
              if active and row['position']['code']=='1'}
    methods=['candidate_regular_workload_v1','candidate_pitcher_rest_v1','candidate_pitcher_profile_v1']
    with worker,worker.cursor() as q:
        q.execute("""select distinct on(mlb_id,methodology) mlb_id,methodology,facts
            from candidate.workload_history where represented=%s and methodology=any(%s) and subject='pitcher'
            order by mlb_id,methodology,revision desc""",(through,methods))
        observed={(pid,method):facts for pid,method,facts in q}
    checks=0
    for pid in sorted(pitchers):
        relief=[r for r in history.get(pid,[]) if not r['stat']['gamesStarted']]
        for size in (3,5,7,14):
            rows=[r['stat'] for r in relief if r['date']>=str(morning-timedelta(days=size))]
            expected=dict(appearances=len(rows),pitches_thrown=sum(r['numberOfPitches'] for r in rows),
                          batters_faced=sum(r['battersFaced'] for r in rows),outs_recorded=sum(r['outs'] for r in rows))
            window=observed[pid,methods[0]]['windows'][str(size)]
            if window['gaps'] or any(window['facts'].get(k)!=v for k,v in expected.items()):
                raise AssertionError(f'Pitcher {pid}/{size}: expected {expected}, observed {window}')
            checks+=1
        expected_last=max((r['date'] for r in relief),default=None)
        from datetime import date
        rest=observed[pid,methods[1]]['rest']['facts']['days_since_last_appearance']
        if rest.get('last_appearance_date')!=expected_last or rest['value']!=(
                (morning-date.fromisoformat(expected_last)).days if expected_last else None):
            raise AssertionError(f'Pitcher {pid} last appeared {expected_last}; observed {rest}')
    return dict(active_pitchers=len(pitchers),window_comparisons=checks,last_appearance_checks=len(pitchers))


def team_states(worker,season,morning):
    """Apply Contract A precedence independently to each qualified arm population."""
    with worker,worker.cursor() as q:
        q.execute("""select distinct on(mlb_id) mlb_id,facts from candidate.workload_history
                     where represented=%s and subject='team' and methodology='candidate_regular_readiness_v1'
                     order by mlb_id,revision desc""",(morning-timedelta(days=1),))
        reports=dict(q.fetchall())
    if set(reports)!=set(season.clubs): raise AssertionError('Expected one readiness report per club')
    states={}
    for team,facts in reports.items():
        if facts.get('reason') or not facts['team_state']:
            raise AssertionError(f"Team {team}: {facts.get('reason')} at {morning}")
        statuses=[((a.get('read') or {}).get('availability') or {}).get('availability_status','unknown').lower()
                  for a in facts['arms'].values()]
        total=len(statuses)
        clean=statuses.count('available')
        severe=sum(s in ('avoid','unavailable') for s in statuses)
        if clean<=2 or 3*severe>=total:
            expected='vulnerable'
        elif clean>=5 and 5*clean>=3*total and severe<=1:
            expected='fresh'
        else:
            expected='stretched'
        if facts['team_state']['public_code']!=expected:
            raise AssertionError(f"Team {team}: expected {expected} from {statuses}, observed {facts['team_state']}")
        states[str(team)]=expected
    return states


def publication_changes(previous,current):
    """Compare the next edition's change claims with the two verified club populations."""
    prior_id=previous['publication']['snapshot']
    new_id=current['publication']['snapshot']
    with closing(local.connect('baseballos_product_api')) as c,c.cursor() as q:
        q.execute("select payload::jsonb->'trusted_team_boards'->'by_team_id' from dashboard_snapshots where id=%s",(new_id,))
        teams=q.fetchone()[0]
    changed=[]
    if set(teams)!=set(previous['team_states']) or set(teams)!=set(current['team_states']):
        raise AssertionError('What Changed club populations differ')
    for team,board in teams.items():
        comparison=board['frozen_what_changed']
        identity=comparison.get('comparison_identity') or {}
        if (identity.get('previous_snapshot_id'),identity.get('current_snapshot_id'))!=(prior_id,new_id):
            raise AssertionError(f'Team {team} change refers to another publication pair')
        different=previous['team_states'][team]!=current['team_states'][team]
        domain=comparison['domains']['team_state']
        if domain['status']!='complete' or domain.get('outcome')!=('changed' if different else 'unchanged'):
            raise AssertionError(f'Team {team} material change differs from independently classified editions: {domain}')
        if different: changed.append(team)
    return dict(clubs=len(teams),changed=sorted(changed))


def public_changes(snapshot, origin):
    """Check the frozen comparisons independently through the identity-bound details API."""
    import json
    from urllib.parse import urlencode
    from urllib.request import urlopen
    with closing(local.connect('baseballos_product_api')) as c,c.cursor() as q:
        q.execute("select payload::jsonb->'trusted_team_boards'->'by_team_id' from dashboard_snapshots where id=%s",(snapshot,))
        boards=q.fetchone()[0]
    matched=[]
    failed=[]
    missing=[]
    for team,board in sorted(boards.items()):
        root=f'{origin}/api/bullpen/teams/{team}/board-v2/'
        with urlopen(root+'core',timeout=15) as response:
            identity=json.load(response)['publication_identity']
        if identity['snapshot_id']!=snapshot: raise AssertionError(f'Team {team}: selected snapshot changed')
        with urlopen(root+'details?'+urlencode(identity),timeout=15) as response:
            value=json.load(response).get('what_changed')
        expected=board['frozen_what_changed']
        if value is None: missing.append(team)
        if value==expected: matched.append(team)
        else: failed.append(team)
    return dict(snapshot=snapshot,clubs=len(boards),matched=len(matched),failed=failed,missing=missing,
                frozen_events=sum(len(b['frozen_what_changed']['events']) for b in boards.values()))
