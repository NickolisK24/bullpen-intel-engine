"""Audit the pinned season archives locally, without fitting or publishing a model."""
import csv
import hashlib
import io
import json
import sys
from collections import Counter, defaultdict
from itertools import groupby
from pathlib import Path
from zipfile import ZipFile

EVIDENCE = Path(__file__).resolve().parent.parent / 'fip' / 'season-evidence.json'
CATEGORIES = ('walk','iw','hbp','single','double','triple','hr','ab','sf','sh','xi')


def streams(z, member):
    with z.open(member) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig'))


def state(row, when):
    return (int(row['outs_'+when]), tuple(bool(row[f'br{n}_{when}']) for n in (1,2,3)))


def audit(root, ref):
    yr = ref['season']
    path = root / f'{yr}.zip'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == ref['sha256']
    events, contact, inning_counts = Counter(), Counter(), Counter()
    sides, pitchers = defaultdict(Counter), defaultdict(Counter)
    states = Counter()
    hr_types, unknown_examples = Counter(), []
    non_bip, special_hr = Counter(), []
    seen_halves = set()
    with ZipFile(path) as archive:
        games = {r['gid']:r for r in streams(archive,f'{yr}gameinfo.csv') if r['gametype']=='regular'}
        assert len(games)==ref['games']
        plays = (p for p in streams(archive,f'{yr}plays.csv') if p['gid'] in games)
        for half, seq in groupby(plays, lambda p:(p['gid'],int(p['inning']),p['top_bot'])):
            assert half not in seen_halves
            seen_halves.add(half)
            all_rows=list(seq)
            rows=[p for p in all_rows if int(p['pa']) or int(p['runs']) or state(p,'pre')!=state(p,'post')]
            if not rows:
                continue
            complete = int(rows[-1]['outs_post']) == 3
            tied_start = state(rows[0],'pre')[1][1]
            inning_counts['complete' if complete else 'unfinished']+=1
            inning_counts['starts_runner_second']+=tied_start
            scheduled=int(games[half[0]]['innings'] or 9)
            training = complete and not any(state(rows[0],'pre')[1]) and half[1]<=scheduled
            if training:
                inning_counts['training_halves']+=1
                for p in rows:
                    states[state(p,'pre')]+=1
            for p in all_rows:
                for k in CATEGORIES:
                    events[k]+=int(p[k])
                if not int(p['pa']):
                    continue
                hr, bunt, bip = (bool(int(p[k])) for k in ('hr','bunt','bip'))
                typ=p['hittype']
                if hr:
                    hr_types[typ or 'unknown']+=1
                if hr and typ not in ('F','L'):
                    special_hr.append([p['gid'],p['pitcher'],p['batter'],p['event'],typ])
                if not hr and not bip and typ in ('F','P'):
                    non_bip[tuple(k for k in ('bunt','sh','sf','ab','hbp','walk','xi','k') if int(p[k]))]+=1
                opportunity = hr or (bip and not bunt and typ in ('F','P'))
                unclassified = bip and not bunt and not hr and typ not in ('F','P','G','L')
                contact['opportunities']+=opportunity
                contact['hr']+=hr
                contact['non_hr_fly']+=opportunity and not hr and typ=='F'
                contact['non_hr_popup']+=opportunity and not hr and typ=='P'
                contact['unknown_non_hr_contact']+=unclassified
                contact['excluded_bunts']+=bip and bunt and not hr
                contact['classified_f_or_p_without_bip_nonhr']+=typ in ('F','P') and not bip and not hr
                if unclassified and len(unknown_examples)<3:
                    unknown_examples.append([p['gid'],p['event']])
                for counts in (sides[p['gid'],p['pitteam']],pitchers[p['gid'],p['pitteam'],p['pitcher']]):
                    counts['hr']+=hr
                    counts['opportunities']+=opportunity
        check={}; extra=Counter()
        for r in streams(archive,f'{yr}pitching.csv'):
            if r['gid'] in games:
                assert r['stattype']=='value'
                key=r['gid'],r['team'],r['id']
                check[key]=check.get(key,0)+int(r['p_hr'])
        for key in check.keys()|pitchers.keys():
            if check.get(key,0)!=pitchers[key]['hr']:
                extra['pitcher_game_hr_disagreements']+=1
        for r in streams(archive,f'{yr}teamstats.csv'):
            if r['gid'] in games:
                assert sides[r['gid'],r['team']]['hr']==int(r['p_hr'])
    assert sum(v['opportunities'] for v in pitchers.values())==contact['opportunities']
    assert sum(hr_types.values())==ref['player']['p_hr']==contact['hr']
    assert len(states)==24
    denominator=events['ab']+events['walk']-events['iw']+events['hbp']+events['sf']
    return dict(season=yr,events=events,woba_denominator=denominator,halves=inning_counts,
                observed_training_states=len(states),min_state_sample=min(states.values()),
                x_candidate=contact,hr_trajectories=hr_types,unknown_examples=unknown_examples,
                non_bip_aerial_pa={','.join(k):v for k,v in non_bip.items()},special_hr=special_hr,
                pitcher_game_hr_disagreements=extra['pitcher_game_hr_disagreements'])

if __name__=='__main__':
    print(json.dumps([audit(Path(sys.argv[1]),r) for r in json.loads(EVIDENCE.read_text())],indent=2))
