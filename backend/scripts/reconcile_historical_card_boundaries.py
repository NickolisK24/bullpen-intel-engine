"""Read pg_restore --data-only text extracts and emit the correction-review index."""
import argparse
import collections
import json
from pathlib import Path


def rows(directory, table):
    with (directory / f'{table}.sql').open() as stream:
        for line in stream:
            if line.startswith('COPY '):
                columns = line.partition(' (')[2].partition(')')[0].split(', ')
            elif line[:1].isdigit():
                yield dict(zip(columns, line.rstrip('\n').split('\t'), strict=True))


def reconcile(directory):
    schedule = collections.defaultdict(list)
    for game in rows(directory, 'scheduled_games'):
        if game['status_state'] == 'final':
            schedule[game['team_id']].append(game)
    for games in schedule.values():
        games.sort(key=lambda g: (g['game_date'], int(g['game_number'])
                   if g['game_number'].isdigit() else 0, g['game_datetime']), reverse=True)
    roster = {(s['team_id'], s['snapshot_date'], s['pitcher_id']): s
              for s in rows(directory, 'roster_status_snapshots')}
    index = {}
    for artifact in rows(directory, 'share_artifacts'):
        if artifact['lifecycle_state'] == 'draft':
            continue
        card = json.loads(artifact['payload'].replace(r'\\', chr(92))).get('card') or {}
        window = card.get('evidence_window')
        if not window:
            continue
        day = card['artifact_context']['data_through']
        team = artifact['team_id']
        games = [int(g['game_pk']) for g in schedule[team] if g['game_date'] <= day][:3]
        flags = set()
        if games != window['game_pks']:
            flags.add('game_population' if set(games) != set(window['game_pks']) else 'game_order')
        for arm in card['reliever_evidence']:
            row = roster.get((team, day, str(arm['pitcher_id'])))
            if row is None:
                flags.add('roster_unresolved')
            elif row['active_roster'] == 'f' or row['roster_status'].lower() != 'active':
                flags.add('roster_conflict')
        if flags:
            index[artifact['public_id']] = sorted(flags)
    return index


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extract_directory', type=Path)
    print(json.dumps(reconcile(parser.parse_args().extract_directory), sort_keys=True, indent=2))
