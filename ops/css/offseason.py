"""Exercise the competitive/offseason boundary on a separate temporary source ledger."""
from contextlib import closing
from datetime import date, timedelta
import os

from sync_v3.competition_calendar import competition_status
from sync_v3.discovery import calendar_requests, competition_calendar_request
from sync_v3.rehearse import isolated_cluster
from sync_v3.replay import install
from sync_v3.staging_publication_target import acquire_window_source


def verify(season):
    # A compressed four-game World Series following this universe's opening slate.
    # Keep it out of the interactive June database and its publication selection.
    first = date(season.opening.year, 10, 24)
    last = first + timedelta(days=3)
    after = last + timedelta(days=1)
    clubs = season.clubs[:2]
    daily = {}
    boxes = {}
    def slate(day, games):
        return dict(date=str(day), totalGames=len(games),games=games)
    daily[season.opening] = slate(season.opening, [
        season.game(season.opening,spec,after) for spec in season.slate(season.opening)])
    for offset in range(4):
        day = first + timedelta(days=offset)
        spec = (9900101+offset,*clubs,1)
        game = season.game(day,spec,after)
        game.update(gameType='W',gamesInSeries=7,seriesGameNumber=offset+1)
        daily[day] = slate(day,[game])
        boxes[f'/game/{spec[0]}/boxscore'] = season.box(day,spec)
    calendar = dict(dates=list(daily.values()),totalGames=sum(d['totalGames'] for d in daily.values()))

    class Transport:
        def _get(self,endpoint,params):
            if endpoint == '/schedule':
                if 'season' in params: return calendar
                day = date.fromisoformat(params['startDate'])
                return dict(dates=[daily[day]],totalGames=daily[day]['totalGames']) if day in daily else dict(dates=[],totalGames=0)
            return boxes[endpoint]

    with isolated_cluster(os.environ['CSS_PG_BIN']) as (owner,connect):
        install(owner)
        with closing(connect()) as worker:
            client = Transport()
            for day in sorted({*daily,after}):
                request = calendar_requests(day)[0]
                acquire_window_source(worker,client,day,request.endpoint,request.params())
                if first<=day<=last:
                    pk=daily[day]['games'][0]['gamePk']
                    acquire_window_source(worker,client,day,f'/game/{pk}/boxscore',{})
            req=competition_calendar_request(first.year)
            acquire_window_source(worker,client,after,req.endpoint,req.params())
            with worker,worker.cursor() as q:
                pre=competition_status(q,last)
                post=competition_status(q,after)
            assert all(pre['clubs'][team]['status']=='active' for team in clubs), pre['clubs'][clubs[0]]
            assert set(post['clubs'])==set(season.clubs)
            assert not post['missing_decisions'] and len(post['decision_sources'])==4, post['missing_decisions']
            assert all(c['status']=='season_complete' and c['basis']=='world_series_decided' for c in post['clubs'].values())
            return dict(before=str(last),after=str(after),active_finalists=2,qualified_decisions=4,completed_clubs=30)
