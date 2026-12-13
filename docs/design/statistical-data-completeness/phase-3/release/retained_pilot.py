"""Read-only isolated October 12 control. Accept only the single reviewed game and receipt."""
import argparse
import csv
import hashlib
import io
import json
from collections import Counter
from pathlib import Path

import psycopg2


def verify(fixture, holds, *, database="pp06_projection_review"):
    assert database in {"pp06_projection_review", "phase3_advanced_lab"}
    game = 775326
    plays = fixture[f'/game/{game}/playByPlay']['body']['allPlays']
    sample = fixture['https://baseballsavant.mlb.com/statcast_search/csv']
    with psycopg2.connect(host='localhost', port=56485, dbname=database) as conn:
        conn.set_session(readonly=True)
        with conn.cursor() as cur:
            cur.execute("""select r.id, r.publication_outcome, p.encoded_json
                from public.sync_runs r join public.arsenal_eligible_reviews e on e.review_id=r.id
                join candidate.fetches f on f.id=(r.publication_outcome->'daily'->>'id')::int
                join candidate.payloads p on p.sha256=f.sha256
                where r.latest_workload_date='2024-10-12' order by r.id desc limit 1""")
            row = cur.fetchone()
            if row is None:
                return dict(qualified=False, reason="no eligible daily receipt")
            review, pin, encoded = row
            assert pin['daily']['id'] == sample['source']
            assert hashlib.sha256(bytes(encoded)).hexdigest() == pin['daily']['sha256']
            assert json.loads(bytes(encoded)) == sample['body']
            assert not pin['daily_review']['field_exceptions']
            cur.execute("""select pitch_fingerprint,accepted_pitch_observation_sequence
                from public.play_by_play_processed_games where mlb_game_pk=%s""", (game,))
            fingerprint, seq = cur.fetchone()
            assert pin['fingerprints'][str(game)] == fingerprint
            assert str(pin['inputs'][str(game)]['pbp']) == str(seq)
            cur.execute("""select p.at_bat_index,p.play_event_index,p.pitcher_mlb_id,p.batter_mlb_id,
                   t.stance,p.is_in_play,p.pitch_type_code,t.before_count
                from public.arsenal_pitch_tracking t join public.game_pitch_events p
                on p.id=t.event_id and p.source_revision=t.event_revision
                where t.review_id=%s and p.mlb_game_pk=%s and p.is_current
                  and p.source_revision=p.event_fingerprint order by 1,2""", (review, game))
            pitches = cur.fetchall()
            cur.execute("""select at_bat_index,pitcher_mlb_id,batter_mlb_id,event_type_code
                from public.game_play_by_play_events where mlb_game_pk=%s""", (game,))
            outcomes = {}
            for idx, pitcher, batter, result in cur:
                assert idx not in outcomes
                outcomes[idx] = (pitcher, batter, result)
            assert len(outcomes) == len(plays)
            cur.execute("""select distinct on (s.id) a.payload_json
                from source_subjects s join source_observations o on o.source_subject_id=s.id
                join source_payload_artifacts a on a.id=o.payload_artifact_id
                where s.source_domain='historical_batter_outcome'
                and (a.payload_json->>'game')::int=%s order by s.id,o.version_number desc""", (game,))
            for (decision,) in cur:
                assert not decision.get('sequence_withheld')
                holds = holds | {(game, int(i)) for i in decision.get('withheld_outcomes', [])}

    assert len(pitches) == 313
    rows = csv.DictReader(io.StringIO(sample['body']['csv'].lstrip('\ufeff')))
    by_pa = {}
    for row in rows:
        if int(row['game_pk']) == game and row['description'] not in ('automatic_ball', 'automatic_strike'):
            by_pa.setdefault(int(row['at_bat_number']) - 1, []).append(row)
    classes, splits = Counter(), Counter()
    for play in plays:
        idx = play['about']['atBatIndex']
        official = [p for p in pitches if p[0] == idx]
        source = sorted(by_pa.get(idx, []), key=lambda r: int(r['pitch_number']))
        assert len(official) == len(source)
        for p, row in zip(official, source):
            assert (p[2],p[3],p[4],p[7]) == (int(row['pitcher']),int(row['batter']),row['stand'],row['balls']+'-'+row['strikes'])
            assert p[5] == (row['type']=='X')
            if p[5]:
                label = row['launch_speed_angle']
                assert not label or int(label) in range(1,7)
                classes[label or 'unknown'] += 1
        if not official or (game, idx) in holds or not play['about']['isComplete']:
            continue
        p = official[-1]
        matchup = play['matchup']
        participants = {(q[2], q[3]) for q in official}
        if participants != {(matchup['pitcher']['id'],matchup['batter']['id'])}:
            continue
        if p[1] != play['playEvents'][-1]['index'] or p[4] != matchup['batSide']['code']:
            continue
        outcome = play['result']['eventType']
        if outcomes[idx] == (p[2], p[3], outcome) and source[-1]['events'] == outcome and p[6] == source[-1]['pitch_type']:
            splits[(p[4],p[6],outcome)] += 1
    return dict(official_pitches=len(pitches),plate_appearances=len(plays),
                classified=sum(classes.values())-classes['unknown'],barrels=classes['6'],
                classes=dict(classes),credited_terminal_pa=sum(splits.values()),
                observed_cells={'/'.join(k):v for k,v in sorted(splits.items())})


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('fixture',type=Path)
    parser.add_argument('register',type=Path)
    args = parser.parse_args()
    held = {tuple(map(int,row['identity'].split('/'))) for row in csv.DictReader(args.register.open())
            if row['population']=='held outcome'}
    assert len(held)==40
    print(json.dumps(verify(json.loads(args.fixture.read_text()),held),indent=2))
