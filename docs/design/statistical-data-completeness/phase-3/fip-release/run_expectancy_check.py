"""Isolated feasibility calculation. Results are proposed methodological controls only."""
from collections import Counter
from fractions import Fraction as Q
from itertools import groupby
import json
import sys
from pathlib import Path
from zipfile import ZipFile

from audit import EVIDENCE, streams, state

EVENTS = ('ubb','hbp','single','double','triple','hr')

def calculate(root, ref):
    y=ref['season']
    occurrences, remaining, runs_by_event, samples = Counter(), Counter(), Counter(), Counter()
    changes, league = Counter(), Counter()
    with ZipFile(root/f'{y}.zip') as z:
        games={r['gid']:int(r['innings'] or 9) for r in streams(z,f'{y}gameinfo.csv') if r['gametype']=='regular'}
        plays=(r for r in streams(z,f'{y}plays.csv') if r['gid'] in games)
        for (gid,inn,side),it in groupby(plays,lambda r:(r['gid'],int(r['inning']),r['top_bot'])):
            rows=[]
            for r in it:
                pre,post=state(r,'pre'),state(r,'post')
                if not (int(r['pa']) or int(r['runs']) or pre!=post):continue
                den=int(r['ab'])+int(r['walk'])-int(r['iw'])+int(r['hbp'])+int(r['sf'])
                assert den in (0,1)
                positive=[k for k in EVENTS if (int(r['walk'])-int(r['iw']) if k=='ubb' else int(r[k]))]
                assert len(positive)<=1 and (not positive or den==1)
                event=positive[0] if positive else ('out' if den and post[0]>pre[0] else 'other')
                league['den']+=den
                league[event]+=1
                batting_score=int(r['score_v' if r['vis_home']=='0' else 'score_h'])
                rows.append((pre,post,int(r['runs']),event,batting_score))
            if not rows or inn>games[gid] or rows[0][0]!=(0,(False,False,False)) or rows[-1][1][0]!=3:continue
            final_score=rows[-1][4]+rows[-1][2]
            remaining_runs=sum(r[2] for r in rows)
            for pre,post,runs,event,score in rows:
                assert final_score-score==remaining_runs
                occurrences[pre]+=1
                remaining[pre]+=remaining_runs
                remaining_runs-=runs
                samples[event]+=1
                runs_by_event[event]+=runs
                changes[event,pre]-=1
                if post[0]<3:
                    changes[event,post]+=1
    assert len(occurrences)==24
    expect={s:Q(remaining[s],n) for s,n in occurrences.items()}
    values={e:(runs_by_event[e]+sum(count*expect[s] for (k,s),count in changes.items() if k==e))/samples[e]
            for e in (*EVENTS,'out')}
    raw={e:values[e]-values['out'] for e in EVENTS}
    numerator=sum(league[e] for e in EVENTS)
    scale=numerator/sum(n*raw[e] for e,n in league.items() if e in raw)
    weights={e:raw[e]*scale for e in EVENTS}
    assert sum(league[e]*weights[e] for e in EVENTS)/league['den']==Q(numerator,league['den'])
    return dict(season=y,eligible_denominator=league['den'],training_samples=samples,scale=float(scale),
                exact_weights={e:str(w) for e,w in weights.items()},
                illustrative_weights={e:round(float(w),6) for e,w in weights.items()},
                target_obp_excluding_ibb=float(Q(numerator,league['den'])),min_state_observations=min(occurrences.values()))

if __name__=='__main__':
    print(json.dumps([calculate(Path(sys.argv[1]),r) for r in json.loads(EVIDENCE.read_text())],indent=2))
