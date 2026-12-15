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
        'material change and immutable share parity',
        'competitive-to-offseason transition','interrupted publication recovery'])
    started=time.monotonic()
    def step(name,command,**kwargs):
        subprocess.run(command,check=True,**kwargs)
        summary['checks'][name]='passed'
    report=local.STATE/'qualification.json'
    try:
        if not local.STATE.exists():
            step('initialize',runner+['init','--opening',str(args.opening),'--seed',str(args.seed)])
        doc=local.configuration()
        if (doc['seed'],doc['opening'])!=(args.seed,str(args.opening)):
            raise ValueError('Seed or opening differs from initialized universe')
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
        backend=local.WRITER/'backend'
        step('fixture_correction_and_refusal',[sys.executable,'-m','pytest','-q','-p','no:cacheprovider',
            'tests/test_sync_v3_corrections.py','tests/test_sync_v3_deployment.py','tests/test_sync_v3_evidence.py',
            'tests/test_sync_v3_competition.py','tests/test_team_state_vnext_contract_a.py','-k',
            'changed_final_only or incomplete_or_contradictory_zero_credit or retry_capture_and_offline_replay or world_series_requires_four_prior or real_world_fixture_classifies_exactly'],cwd=backend,
            env=dict(os.environ,SYNC_V3_TEST_PG_BIN=os.environ['CSS_PG_BIN']))
        import socket
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',5179))
        import signal
        server=subprocess.Popen(runner+['start'],start_new_session=True)
        try:
            for attempt in range(100):
                if server.poll() is not None: raise RuntimeError('Simulator frontend exited')
                try:
                    with urllib.request.urlopen('http://127.0.0.1:5179/',timeout=1) as response:
                        if b'LOCAL SIMULATION' in response.read(): break
                except OSError: pass
                time.sleep(.2)
            else: raise RuntimeError('Local frontend startup timed out')
            step('browser_navigation',['node',str(local.ROOT/'ops/css/browser.cjs'),str(local.STATE/'report.json')])
        finally:
            if server.poll() is None: os.killpg(server.pid,signal.SIGTERM)
            server.wait()
        if summary['unverified']:
            raise AssertionError('Required qualification remains unexercised: '+', '.join(summary['unverified']))
    except Exception as exc:
        summary['failed_assertion']=str(exc)
        raise
    finally:
        summary['seconds']=round(time.monotonic()-started,2)
        if local.STATE.exists(): report.write_text(json.dumps(summary,indent=2)+'\n')
        print(json.dumps(summary,indent=2),flush=True)
