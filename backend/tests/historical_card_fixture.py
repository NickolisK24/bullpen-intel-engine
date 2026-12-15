"""Complete dated source evidence for publication integration fixtures."""
from datetime import datetime, timedelta

from models.fatigue_score import FatigueScore
from models.game_log import GameLog
from models.postgame_processed_game import PostgameProcessedGame
from models.scheduled_game import ScheduledGame
from services.primary_roster_inputs import _digest, _record_view
from tests.roster_readiness_fixture import seed_roster_readiness_snapshots
from utils.db import db


def seed_card_authorities(pitchers, day):
    at = datetime.combine(day, datetime.min.time())
    for pitcher in pitchers:
        team_id = pitcher.team_id
        pitcher.position = 'RP'
        pitcher.roster_status = 'ACTIVE'
        pitcher.roster_status_source = 'mlb_stats_api:roster_sync:active'
        game_pk = 990000 + team_id
        db.session.add_all([
            ScheduledGame(team_id=team_id, game_pk=game_pk, game_number=1, game_date=day,
                          opponent_team_id=999, game_type='R', status_state='final'),
            PostgameProcessedGame(mlb_game_pk=game_pk, game_date=day, pitching_lines_seen=1,
                                  processed_at=at, home_team_id=team_id, away_team_id=999),
            GameLog(pitcher_id=pitcher.id, mlb_game_pk=game_pk, game_date=day, created_at=at,
                    appearance_team_status='resolved', appearance_team_id=team_id, games_started=0,
                    innings_pitched=1.0, innings_pitched_outs=3, pitches_thrown=10),
            FatigueScore(pitcher_id=pitcher.id, raw_score=10, calculated_at=at, risk_level='LOW',
                         days_since_last_appearance=0),
        ])
        for offset in (1, 2):
            earlier = day - timedelta(days=offset)
            prior_key = game_pk + 10000 * offset
            db.session.add_all([
                ScheduledGame(team_id=team_id, game_pk=prior_key, game_date=earlier, game_type='R',
                              game_number=1, status_state='final'),
                PostgameProcessedGame(mlb_game_pk=prior_key, game_date=earlier, pitching_lines_seen=2,
                                      home_team_id=team_id, away_team_id=999, processed_at=at),
            ])
        entries = [{'person': {'id': pitcher.mlb_id}, 'position': {'abbreviation': 'RP'}}]
        _record_view(team_id, 'active', day, {'records': entries, 'roster_sha256': _digest(entries)},
                     (at, at), True, None)
    seed_roster_readiness_snapshots([day])


def published_snapshot(snapshot_id, day, cutoff, sync_run_id=None):
    from models.dashboard_snapshot import DashboardSnapshot
    from models.sync_run import SyncRun

    snapshot = db.session.get(DashboardSnapshot, snapshot_id)
    if snapshot is None:
        if sync_run_id is None:
            run = SyncRun(job_name='dated_publication_fixture')
            db.session.add(run)
            db.session.flush()
            sync_run_id = run.id
        snapshot = DashboardSnapshot(id=snapshot_id, snapshot_type='bullpen_dashboard', status='ready',
                                     data_through=day, published_at=cutoff, is_published=True,
                                     sync_run_id=sync_run_id, payload={})
        db.session.add(snapshot)
        db.session.flush()
    return snapshot


def capture_active_roster(team_id, day):
    from models.pitcher import Pitcher

    pitchers = Pitcher.query.filter_by(team_id=team_id, active=True).order_by(Pitcher.id).all()
    entries = [
        {'person': {'id': p.mlb_id}, 'position': {'abbreviation': p.position or 'P'}}
        for p in pitchers if (p.roster_status or '').upper() == 'ACTIVE'
    ]
    at = datetime.combine(day, datetime.min.time())
    _record_view(team_id, 'active', day, {'records': entries, 'roster_sha256': _digest(entries)},
                 (at, at), True, None)


def completed_game(team_id, opponent, pk, day, *, number=1, lines=1):
    final = datetime.combine(day, datetime.min.time()) + timedelta(hours=number + 12)
    for club, other, side in ((team_id, opponent, 'home'), (opponent, team_id, 'away')):
        if not ScheduledGame.query.filter_by(team_id=club, game_pk=pk).first():
            db.session.add(ScheduledGame(team_id=club, opponent_team_id=other, home_away=side,
                                         game_type='R', game_pk=pk, game_date=day, status_state='final',
                                         game_number=number, game_datetime=final - timedelta(hours=3)))
    if not PostgameProcessedGame.query.filter_by(mlb_game_pk=pk).first():
        db.session.add(PostgameProcessedGame(mlb_game_pk=pk, game_date=day, game_type='R',
                       home_team_id=team_id, away_team_id=opponent, processed_at=final,
                       pitching_lines_seen=lines, processing_status=PostgameProcessedGame.STATUS_FULLY_PROCESSED))
