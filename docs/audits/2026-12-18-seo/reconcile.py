"""Verify the frozen public inventory against fresh reader responses, without the generator."""
import concurrent.futures
import json
import re
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

root = Path(__file__).resolve().parents[3]
inventory = json.loads((root / 'frontend/research/search-inventory.json').read_text())
origin = 'https://baseballos-api.onrender.com/api/bullpen/'
def read(path):
    with urlopen(origin + path, timeout=45) as response:
        return json.load(response)

teams = {}
people = {}
for abbr in 'ATH ATL AZ BAL BOS CHC CIN CLE COL CWS DET HOU KC LAA LAD MIA MIL MIN NYM NYY PHI PIT SD SEA SF STL TB TEX TOR WSH'.split():
    path = 'teams/' + abbr + '/history/research?season=2026'
    data = read(path)
    editions = [row for row in data['rows'] if row['kind'] == 'edition' and row['href'] == '/share/'+row['id']
                and re.fullmatch('[a-f0-9]{64}', row['revision'])]
    assert data['season'] == 2026 and data['team']['team_abbreviation'] == abbr
    if not data['coverage']['verified'] or not editions:
        continue
    teams[abbr] = data['team']['team_id']
    frozen = next(t for t in inventory['teams'] if t['abbr'] == abbr)
    assert frozen['name'] == data['team']['team_name'] and frozen['verified'] == data['coverage']['verified']
    for actual, stored in zip(editions[:3], frozen['editions']):
        assert all(actual[key] == stored[key] for key in stored)
    for row in read(path+'&view=trends')['pitchers']:
        assert row['id'] not in people or people[row['id']] == row['name']
        people[row['id']] = row['name']

by_id = {value:key for key,value in teams.items()}
def select(pid):
    try:
        result = read(f'pitchers/{pid}/appearances?limit=5&scope=relief&season=2026')
    except HTTPError as error:
        if error.code == 409 and json.load(error)['error'] in ['official_source_refused','incomplete_appearance_population']:
            return pid,None
        raise
    assert result['pitcher']['id'] == pid and result['pitcher']['mlb_id'] > 0
    rows = [r for r in result['appearances'] if r['role'] == 'relief' and r['pitcher_id'] == pid
            and r['attribution'] == 'resolved' and r['processing_confirmed'] and r['finality'] == 'final'
            and r['team_id'] in by_id and r['game_date'].startswith('2026-')
            and r['game_pk'] > 0 and re.fullmatch('[a-f0-9]{64}',r['source_revision'])]
    if len(set(r['game_date'] for r in rows)) < 2:
        return pid,None
    return pid,dict(id=pid,name=people[pid],mlbId=result['pitcher']['mlb_id'],
                    appearances=[dict(date=r['game_date'],game=r['game_pk'],club=by_id[r['team_id']],
                                      revision=r['source_revision']) for r in rows[:3]])

with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results = dict(pool.map(select, sorted(people)))
qualified = [record for record in results.values() if record]
excluded = [pid for pid,record in results.items() if not record]
assert set(teams) == {row['abbr'] for row in inventory['teams']}
assert qualified == inventory['pitchers']
assert excluded == [row['id'] for row in inventory['excluded']]
if len(sys.argv) == 2:
    # The independent browser verifier only needs identities, exclusions and
    # publication eligibility; never feed it a copy of the generated sitemap.
    report = dict(teams=[dict(abbr=abbr, name=next(t['name'] for t in inventory['teams'] if t['abbr'] == abbr))
                         for abbr in teams], pitchers=qualified,
                  excluded=[dict(id=pid) for pid in excluded], stories=inventory['stories'])
    Path(sys.argv[1]).write_text(json.dumps(report) + '\n')
print(json.dumps(dict(teams=len(teams),candidates=len(people),qualified=len(qualified),excluded=len(excluded),pass_inventory=True)))
