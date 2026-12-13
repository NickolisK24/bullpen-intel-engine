"""Independent team batting ledger checks on all full-season scaling inputs."""
import csv
import io
import json
import sys
from collections import Counter
from pathlib import Path
from zipfile import ZipFile

directory=Path(__file__).resolve().parent
for audit, prototype in zip(json.loads((directory/'retained-method-inputs.json').read_text()),
                            json.loads((directory/'woba-feasibility.json').read_text())):
    year=audit['season']
    sums=Counter()
    with ZipFile(Path(sys.argv[1])/f'{year}.zip') as archive:
        with archive.open(f'{year}teamstats.csv') as source:
            for r in csv.DictReader(io.TextIOWrapper(source)):
                if r['gametype']=='regular':
                    assert r['stattype']=='value'
                    for f in ('h','d','t','hr','ab','sf','w','iw','hbp'):
                        sums[f]+=int(r['b_'+f])
    events=audit['events']
    assert [sums[k] for k in ('w','iw','hbp','d','t','hr','ab','sf')] == [
        events[k] for k in ('walk','iw','hbp','double','triple','hr','ab','sf')]
    assert sums['h']-sums['d']-sums['t']-sums['hr']==events['single']
    denominator=sums['ab']+sums['w']-sums['iw']+sums['hbp']+sums['sf']
    assert denominator==audit['woba_denominator']==prototype['eligible_denominator']
    target=(sums['h']+sums['w']-sums['iw']+sums['hbp'])/denominator
    assert target==prototype['target_obp_excluding_ibb']
    print(year,denominator,target)
