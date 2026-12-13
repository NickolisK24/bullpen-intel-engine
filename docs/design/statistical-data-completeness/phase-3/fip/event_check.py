"""Second, play-level MLB population and calibration check; no provider calls."""
import csv
import io
import json
from collections import Counter
from fractions import Fraction
from pathlib import Path
import sys
from zipfile import ZipFile

def verify(root, record):
    y = record['season']
    sums, games = Counter(), set()
    with ZipFile(root / f"{y}.zip") as z, z.open(f"{y}plays.csv") as member:
        for r in csv.DictReader(io.TextIOWrapper(member,encoding='utf-8-sig')):
            if r['gametype'] != 'regular':
                continue
            games.add(r['gid'])
            for field in ('hr','walk','iw','hbp','k','er','tur','fly','pa','bip'):
                sums[field] += int(r[field])
            sums['outs'] += int(r['outs_post']) - int(r['outs_pre'])
            sums['popup'] += r['hittype'] == 'P'
            sums['homers_coded_fly'] += int(r['fly']) * int(r['hr'])
            sums['pa_without_pitcher'] += int(r['pa']) * (not r['pitcher'])
    assert len(games) == record['games']
    inputs = [sums[k] for k in ('outs','er','hr','walk','iw','hbp','k')]
    inputs[1] += sums["tur"]  # Earned for the individual pitcher only.
    pitcher = record['player']
    expected = [pitcher[k] for k in ('p_ipouts','p_er','p_hr','p_w','p_iw','p_hbp','p_k')]
    assert inputs == expected
    constant = Fraction(27*(sums['er']+sums['tur']) - 39*sums['hr'] - 9*(sums['walk']+sums['hbp']) + 6*sums['k'], sums['outs'])
    assert str(constant) == record['rational']
    return dict(season=y, counts=sums, individual_earned_runs=inputs[1], constant=str(constant))

if __name__ == '__main__':
    records=json.loads(Path(__file__).with_name('season-evidence.json').read_text())
    print(json.dumps([verify(Path(sys.argv[1]),r) for r in records],indent=2))
