"""Deterministic MLB wire records. No database, network or BaseballOS calculations."""
from datetime import date, timedelta
from functools import lru_cache
from hashlib import sha256
from random import Random

from services.mlb_club_directory import MLB_CLUBS

CLUBS = {c.team_id: c for c in MLB_CLUBS}
FIRST = 'Arlen Bram Cato Dane Ellis Flynn Gray Hollis Ivo Jules Kit Linden'.split()
LAST = 'Ashford Baywood Corwin Dunley Eastmere Fairholt Glenwick Harrowby Ingleby Juniper'.split()


def innings(outs):
    return f'{outs // 3}.{outs % 3}'


class Season:
    def __init__(self, seed, opening):
        self.seed = seed
        self.opening = opening
        self.clubs = list(CLUBS)
        Random(seed).shuffle(self.clubs)

    def person(self, team, slot):
        pid = 8000000 + team * 100 + slot
        hand = 'L' if (slot + team) % 4 == 0 else 'R'
        return dict(id=pid, fullName=f'{FIRST[(slot + self.seed) % len(FIRST)]} '
                    f'{LAST[(team + slot) % len(LAST)]}-{CLUBS[team].abbreviation}{slot:02}',
                    pitchHand={'code': hand}, batSide={'code': hand})

    def members(self, team, day):
        """One-for-one trade on day 8. Day 10–12 injured-list replacement."""
        idx = (day - self.opening).days
        a, b = self.clubs[:2]
        result = []
        for slot in range(40):
            origin = (b if team == a else a) if idx >= 8 and team in (a,b) and slot == 8 else team
            pitcher = slot < 13 or 26 <= slot < 33
            injured = team == a and 10 <= idx < 13 and slot == 9
            active = slot < 26 and not injured or team == a and 10 <= idx < 13 and slot == 26
            pos = '1' if pitcher else str(2 + slot % 8)
            result.append((active, dict(person=self.person(origin,slot), parentTeamId=team,
                position=dict(code=pos,abbreviation='P' if pitcher else 'C' if pos=='2' else 'IF'),
                status=dict(code='D10' if injured else 'A' if active else 'RM'))))
        return result

    def slate(self, day):
        n = (day-self.opening).days
        if n < 0: return []
        wheel = self.clubs[1:]
        k = n % len(wheel)
        order = self.clubs[:1] + wheel[k:] + wheel[:k]
        games = []
        for i in range(15):
            if i == 0 and n % 14 == 5: continue
            sides = (order[i],order[-1-i])
            if (n + i) % 2: sides = sides[::-1]
            for number in range(1, 3 if i == 0 and n % 14 == 6 else 2):
                games.append((9000000 + n*100 + i*2 + number, *sides, number))
        return games

    def game(self, day, spec, morning):
        pk, home, away, num = spec
        final = day < morning
        sides = {}
        for key,team in [('home',home),('away',away)]:
            c = CLUBS[team]
            sides[key] = dict(team=dict(id=team,name=c.team_name,abbreviation=c.abbreviation))
            if final: sides[key].update(score=int(key=='away'), isWinner=key=='away')
        dh = (day-self.opening).days % 14 == 6 and pk%100 in (1,2)
        return dict(gamePk=pk,officialDate=str(day),gameDate=f'{day}T{16 if dh and num==1 else 23}:05:00Z',
            gameType='R',season=str(day.year),teams=sides,doubleHeader='Y' if dh else 'N',gameNumber=num,
            status=dict(statusCode='F' if final else 'S',detailedState='Final' if final else 'Scheduled',
                        abstractGameState='Final' if final else 'Preview'))

    @lru_cache(maxsize=96)
    def box(self, day, spec):
        pk,home,away,num=spec
        n=(day-self.opening).days
        extra = pk%100 == 3 and n%7==3
        box = dict(gamePk=pk,teams={})
        for side,team in [('home',home),('away',away)]:
            staff=[r['person'] for active,r in self.members(team,day) if active and r['position']['code']=='1']
            starter=(n+num-1)%5
            # Different usage patterns exercise concentrated and rotating relief groups.
            rotation=n if team%3 or n<8 else n//3
            first=5+(rotation+num-1)%8
            second=5+(rotation+num)%8
            starts=3 if (n+team)%5==0 else 6
            segments=[(starter,starts),(first,8-starts),(second,2 if extra else 1)]
            entries={}
            for j,(slot,ip) in enumerate(segments):
                p=staff[slot]; outs=3*ip
                hr=int(side=='home' and j==(2 if extra else 0))
                rng=Random(f'{self.seed}/{pk}/{p["id"]}')
                walks=rng.randint(0,ip); hits=hr+rng.randint(0,ip); bf=outs+hits+walks
                strikes=2*outs+hits; balls=4*walks+rng.randrange(outs+1)
                line=dict(inningsPitched=innings(outs),gamesPitched=1,gamesStarted=int(j==0),
                    gamesFinished=int(j==2),battersFaced=bf,hits=hits,runs=hr,earnedRuns=hr,
                    homeRuns=hr,baseOnBalls=walks,strikeOuts=outs//3,numberOfPitches=strikes+balls,
                    strikes=strikes,balls=balls,hitBatsmen=0,wildPitches=0,inheritedRunners=0,
                    inheritedRunnersScored=0,wins=int(side=='away' and j==(1 if starts<5 or extra else 0)),
                    losses=hr,saves=int(side=='away' and j==2 and not extra),holds=0,blownSaves=0)
                entries[f'ID{p["id"]}']=dict(person=p,position=dict(code='1',abbreviation='P'),
                                             stats={'pitching':line})
            box['teams'][side]=dict(team=dict(id=team,name=CLUBS[team].team_name,
                abbreviation=CLUBS[team].abbreviation),pitchers=[e['person']['id'] for e in entries.values()],
                players=entries,teamStats={'pitching':{'inningsPitched':innings((9+extra)*3)}})
        return box

    @lru_cache(maxsize=4)
    def logs(self, through):
        players = {}
        for n in range((through-self.opening).days+1):
            day=self.opening+timedelta(days=n)
            for spec in self.slate(day):
                for staff in self.box(day,spec)['teams'].values():
                    for entry in staff['players'].values():
                        line=dict(entry['stats']['pitching'])
                        whole, part = line['inningsPitched'].split('.')
                        line.update(outs=3*int(whole)+int(part),saveOpportunities=line['saves'])
                        person=entry['person']
                        players.setdefault(person['id'],[]).append(dict(player=person,team=staff['team'],
                            sport=dict(id=1),stat=line,season=str(day.year),gameType='R',date=str(day),
                            game=dict(gamePk=spec[0])))
        return players

    def fetch(self, endpoint, params, morning):
        if endpoint.startswith('/people/') and endpoint.endswith('/stats'):
            if params['gameType']!='R': return dict(stats=[])
            through=min(date.fromisoformat(params.get('endDate',str(morning))),morning-timedelta(days=1))
            rows=self.logs(through).get(int(endpoint.split('/')[2]),[])
            kind=params['stats']
            if kind=='byDateRange' and rows:
                totals=[]
                for team in sorted({r['team']['id'] for r in rows}):
                    same=[row for row in rows if row['team']['id']==team]
                    combined={k:sum(row['stat'][k] for row in same) for k in same[0]['stat'] if k!='inningsPitched'}
                    combined['inningsPitched']=innings(combined['outs'])
                    totals.append(dict(player=same[0]['player'],team={'id':team},sport=dict(id=1),
                                       season=str(through.year),gameType='R',stat=combined))
                rows=totals
            return dict(stats=[dict(type=dict(displayName=kind),group=dict(displayName='pitching'),splits=rows)])

        if endpoint=='/schedule':
            first=self.opening if 'season' in params else date.fromisoformat(params['startDate'])
            end=morning+timedelta(days=7) if 'season' in params else date.fromisoformat(params['endDate'])
            dates=[]
            for offset in range((end-first).days+1):
                day=first+timedelta(days=offset)
                games=[self.game(day,s,morning) for s in self.slate(day)]
                if games: dates.append(dict(date=str(day),games=games,totalGames=len(games)))
            return dict(totalGames=sum(d['totalGames'] for d in dates),dates=dates)
        if endpoint=='/transactions':
            first=date.fromisoformat(params['startDate'])
            last=date.fromisoformat(params.get('endDate',str(first)))
            a,b=self.clubs[:2]
            rows=[]
            movements=[(8,'TR','Trade',a,8,a,b),(8,'TR','Trade',b,8,b,a),
                       (10,'SC','Injured list',a,9,a,a),(10,'CU','Recalled',a,26,a,a),
                       (13,'SC','Activated',a,9,a,a),(13,'OPT','Optioned',a,26,a,a)]
            for index,(offset,code,description,origin,slot,depart,arrive) in enumerate(movements):
                d=self.opening+timedelta(days=offset)
                if first<=d<=min(last,morning):
                    rows.append(dict(id=8800001+index,date=str(d),effectiveDate=str(d),typeCode=code,
                        typeDesc=description,person=self.person(origin,slot),fromTeam={'id':depart},toTeam={'id':arrive}))
            return dict(transactions=rows)
        if endpoint.startswith('/teams/') and endpoint.endswith('/roster'):
            team=int(endpoint.split('/')[2]);kind=params['rosterType']
            rows=[r for active,r in self.members(team,date.fromisoformat(params['date']))
                  if kind in ('40Man','fullRoster') or kind=='active' and active]
            if params.get('hydrate')=='person':
                logs=self.logs(min(date.fromisoformat(params['date']),morning-timedelta(days=1)))
                for row in rows:
                    games=logs.get(row['person']['id'],[])
                    if games: row['person']['mlbDebutDate']=games[0]['date']
            return dict(teamId=team,rosterType=kind,roster=rows)
        if '/game/' in endpoint:
            pk=int(endpoint.split('/game/')[1].split('/')[0])
            day=self.opening+timedelta(days=(pk-9000000)//100)
            spec=next(s for s in self.slate(day) if s[0]==pk)
            if endpoint.endswith('feed/live'):
                return dict(gamePk=pk,gameData=self.game(day,spec,morning),liveData={})
            if day>=morning: raise ValueError('final unavailable')
            if endpoint.endswith('/boxscore'): return self.box(day,spec)
            if endpoint.endswith('/linescore'):
                return dict(innings=[dict(num=i+1) for i in range(int(self.box(day,spec)['teams']['home']['teamStats']['pitching']['inningsPitched'].split('.')[0]))])
            if endpoint.endswith('/playByPlay'):
                return self.plays(day,spec)
        raise ValueError(f'Unsupported CSS source request {endpoint} {params}')

    def plays(self,day,spec):
        events=[]
        for side,batting,half in [('home',spec[2],'top'),('away',spec[1],'bottom')]:
            recorded_outs=0
            batters=0
            for index,entry in enumerate(self.box(day,spec)['teams'][side]['players'].values()):
                line=entry['stats']['pitching']
                outs=3*int(line['inningsPitched'].split('.')[0])
                results=(['home_run']*line['homeRuns']+['single']*(line['hits']-line['homeRuns'])+
                         ['walk']*line['baseOnBalls']+['strikeout']*line['strikeOuts']+
                         ['field_out']*(outs-line['strikeOuts']))
                # Distribute baserunners through the outing, preserving its last out.
                r=Random(f'{self.seed}/{spec[0]}/{index}/{side}')
                before=results[:-1]
                r.shuffle(before)
                results=before+results[-1:]
                # Pitch totals are allocated to complete plate appearances. The box
                # provides no measured velocity, spin or location in this universe.
                strike_sequences={'strikeout':['C','C','S'],'field_out':['X'],'home_run':['X'],'single':['X'],'walk':[]}
                calls=[(['B']*4 if v=='walk' else list(strike_sequences[v])) for v in results]
                extra_strikes=line['strikes']-sum(len(seq) for v,seq in zip(results,calls) if v!='walk')
                extra_balls=line['balls']-4*line['baseOnBalls']
                for i,v in enumerate(results):
                    if extra_strikes and v=='field_out':
                        calls[i].insert(0,'C')
                        extra_strikes-=1
                    if extra_balls and v!='walk':
                        calls[i].insert(0,'B')
                        extra_balls-=1
                if extra_strikes or extra_balls: raise ValueError('Pitch allocation differs from box')
                for i,result in enumerate(results):
                    inning=1+recorded_outs//3
                    is_out=result in ('field_out','strikeout')
                    recorded_outs+=int(is_out)
                    pitcher=entry['person']
                    actions=[]
                    if index and i==0:
                        actions.append(dict(isPitch=False,details={'eventType':'pitching_substitution'},player=pitcher))
                    for number,code in enumerate(calls[i],1):
                        actions.append(dict(type='pitch',isPitch=True,pitchNumber=number,index=len(actions),
                            details=dict(call=dict(code=code),isBall=code=='B',isStrike=code in ('C','S'),
                                         isInPlay=code=='X')))
                    events.append(dict(about=dict(inning=inning,halfInning=half,isComplete=True,
                        isTopInning=half=='top',outs=(recorded_outs-1)%3+1 if is_out else recorded_outs%3),
                        matchup=dict(pitcher=pitcher,batter=self.person(batting,13+batters%9)),
                        result=dict(eventType=result,event=result.replace('_',' ').title()),playEvents=actions))
                    batters+=1
        events.sort(key=lambda p:(p['about']['inning'],not p['about']['isTopInning']))
        score=0
        for n,event in enumerate(events):
            event['about']['atBatIndex']=n
            score+=int(event['result']['eventType']=='home_run')
            event['result'].update(homeScore=0,awayScore=score)
        return dict(allPlays=events)
