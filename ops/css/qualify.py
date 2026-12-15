"""Single-entry qualification using this worktree and disposable resources only."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time
import urllib.request
import local


def immutable_shares(snapshot):
    from contextlib import closing
    with closing(local.connect('baseballos_product_api')) as c,c.cursor() as q:
        q.execute("""select public_id,encode(sha256(convert_to(payload::text,'UTF8')),'hex')
                     from share_artifacts where source_snapshot_id=%s and published_at is not null""",(snapshot,))
        return dict(q.fetchall())


def run(args):
    runner=[sys.executable,str(local.ROOT/'ops/css/runner.py')]
    summary=dict(seed=args.seed,opening=str(args.opening),checks={},unverified=[
        'measured Statcast movement and velocity','real-source production delivery'])
    started=time.monotonic()
    def step(name,command,**kwargs):
        summary['checks'][name]='failed'
        subprocess.run(command,check=True,**kwargs)
        summary['checks'][name]='passed'
    report=local.STATE/'qualification.json'
    try:
        if not local.STATE.exists():
            step('initialize',runner+['init','--opening',str(args.opening),'--seed',str(args.seed),'--days',str(args.days)])
        doc=local.configuration()
        if (doc['seed'],doc['opening'],doc.get('days',14))!=(args.seed,str(args.opening),args.days):
            raise ValueError('Seed, opening or history length differs from initialized universe')
        for stage,action in [('morning','sync'),('replay','sync'),('next_day','next-day')]:
            step(stage,runner+[action])
            summary[stage]=json.loads((local.STATE/'report.json').read_text())
            if stage=='morning':
                original_shares=immutable_shares(summary[stage]['publication']['snapshot'])
            elif original_shares!=immutable_shares(summary['morning']['publication']['snapshot']):
                raise AssertionError('Historical public share payload or identity changed')

        before,after=summary['morning'],summary['replay']
        for key in ('population','team_game_splits'):
            if before[key]!=after[key]: raise ValueError('Replay changed '+key)
        if before['publication']['snapshot']!=after['publication']['snapshot']:
            raise ValueError('Replay selected another snapshot')
        if summary['next_day']['population']['games']<=before['population']['games']:
            raise ValueError('No newly processed final games')
        from roster_witness import compare as roster_witness
        from datetime import date
        summary['roster_confirmations']=roster_witness(date.fromisoformat(before['morning']))
        if summary['roster_confirmations']['confirmed']!=120:
            raise AssertionError('Expected 120 verified dated roster confirmations')
        from reconcile import publication_changes
        summary['changes']=publication_changes(before,summary['next_day'])
        if not original_shares: raise AssertionError('No immutable share population was exercised')
        summary['immutable_share_readbacks']=len(original_shares)
        from offseason import verify as verify_offseason
        from universe import Season
        summary['competitive_to_offseason']=verify_offseason(Season(args.seed,args.opening))
        backend=local.WRITER/'backend'
        step('fixture_correction_and_refusal',[sys.executable,'-m','pytest','-q','-p','no:cacheprovider',
            'tests/test_sync_v3_corrections.py','tests/test_sync_v3_deployment.py','tests/test_sync_v3_evidence.py',
            'tests/test_sync_v3_competition.py','tests/test_team_state_vnext_contract_a.py','tests/test_sync_v3_private_publication.py','tests/test_team_game_pitching_splits.py','-k',
            'changed_final_only or incomplete_or_contradictory_zero_credit or retry_capture_and_offline_replay or world_series_requires_four_prior or real_world_fixture_classifies_exactly or board_resume_only_uses_current_generation or official_transaction_recheck_creates_one_successor or recompute_is_idempotent or nullable_arithmetic or uses_historical_appearance_team'],cwd=backend,
            env=dict(os.environ,TEST_DATABASE_URL='sqlite:///:memory:',SYNC_V3_TEST_PG_BIN=os.environ['CSS_PG_BIN']))
        from contextlib import closing
        last=summary['next_day']
        with closing(local.connect('baseballos_product_api')) as db,db.cursor() as q:
            q.execute("select id,full_name from pitchers where mlb_id between 8010000 and 8019999 order by id limit 1")
            pitcher,name=q.fetchone()
            q.execute("select min(game_pk) from scheduled_games where game_date=%s",(last['morning'],))
            matchup=q.fetchone()[0]
        browser_input=dict(last,pitcher_id=pitcher,pitcher_name=name,game_pk=matchup,share_id=sorted(original_shares)[0])
        (local.STATE/'browser-input.json').write_text(json.dumps(browser_input))
        import socket
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',local.HTTP_PORT))
        import signal
        server=subprocess.Popen(runner+['start'],start_new_session=True)
        try:
            for attempt in range(100):
                if server.poll() is not None: raise RuntimeError('Simulator frontend exited')
                try:
                    with urllib.request.urlopen(f'http://127.0.0.1:{local.HTTP_PORT}/',timeout=1) as response:
                        if b'LOCAL SIMULATION' in response.read(): break
                except OSError: pass
                time.sleep(.2)
            else: raise RuntimeError('Local frontend startup timed out')
            step('browser_navigation',['node',str(local.ROOT/'ops/css/browser.cjs'),str(local.STATE/'browser-input.json')])
            from reconcile import public_changes
            checked=public_changes(last['publication']['snapshot'],f'http://127.0.0.1:{local.HTTP_PORT}')
            summary['public_what_changed']=checked
            summary['checks']['public_what_changed']='failed' if checked['failed'] else 'passed'
            if checked['failed']:
                raise AssertionError(f"What Changed delivery matched {checked['matched']}/{checked['clubs']} frozen comparisons")
        finally:
            if server.poll() is None: os.killpg(server.pid,signal.SIGTERM)
            server.wait()
        summary['status']='passed'
    except Exception as exc:
        summary['status']='failed'
        summary['failed_assertion']=str(exc)
        detail=local.STATE/'report.json'
        if detail.exists():
            last=json.loads(detail.read_text())
            if last.get('failure'): summary['failed_assertion']=last['failure']
        raise
    finally:
        summary['seconds']=round(time.monotonic()-started,2)
        if local.STATE.exists():
            report.write_text(json.dumps(summary,indent=2)+'\n')
            stages=['initialize','morning','replay','next_day','fixture_correction_and_refusal','browser_navigation','public_what_changed']
            lines=['# Simulator qualification','',f"Seed {args.seed}, opening {args.opening}.",'']
            lines += [f"- {stage}: {summary['checks'].get(stage,'not exercised')}" for stage in stages]
            if 'failed_assertion' in summary: lines+=['',summary['failed_assertion']]
            lines+=['','Unverified: '+', '.join(summary['unverified'])]
            (local.STATE/'summary.md').write_text('\n'.join(lines)+'\n')
        print(json.dumps(summary,indent=2),flush=True)
