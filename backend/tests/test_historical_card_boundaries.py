from datetime import datetime, timedelta

import pytest

from models.game_log import GameLog
from models.pitcher import Pitcher
from models.postgame_processed_game import PostgameProcessedGame
from models.scheduled_game import ScheduledGame
from services.historical_card_authority import HistoricalEvidenceUnavailable, dated_bullpen
from services.historical_card_review import historical_card_notice
from services.primary_roster_inputs import _digest, _record_view
from services.team_state_card_metrics import _last_completed_team_games, _window_workload_by_pitcher
from services.team_state_payload import TEAM_STATE_LATEST, TeamStatePayloadRefused, build_team_state_payload
from tests.test_team_state_card_v1_2 import SLATE, TEAM_ID, _seed_team, _source, app
from utils.db import db


@pytest.mark.parametrize('club,identities', [(147, [823543, 823494, 823492, 823493]),
                                             (110, [824735, 824732, 824812, 824811])])
def test_official_game_order_and_distinct_appearances(app, club, identities):
    first, second, third, fourth = identities
    pitcher = Pitcher(mlb_id=123456, full_name='Window witness', team_id=club)
    db.session.add(pitcher)
    db.session.flush()
    for key, offset, number in [(first, 0, 1), (second, 0, 2), (third, 1, 1), (fourth, 2, 1)]:
        day = SLATE + timedelta(days=offset)
        db.session.add(ScheduledGame(team_id=club, game_pk=key, game_date=day,
                                     game_number=number, status_state='final', game_type='R'))
        if key in (first, third):
            db.session.add(GameLog(pitcher_id=pitcher.id, mlb_game_pk=key, game_date=day,
                                   innings_pitched=1.0, innings_pitched_outs=3, pitches_thrown=11))
    assert [g.game_pk for g in _last_completed_team_games(club, SLATE)] == [second, first]
    keys = [g.game_pk for g in _last_completed_team_games(club, day)]
    assert keys == [fourth, third, second]
    assert _window_workload_by_pitcher([pitcher.id], keys)[pitcher.id] == {'appearances': 1, 'outs': 3}


def test_unknown_doubleheader_order_refuses(app):
    for key in [902, 899]:
        db.session.add(ScheduledGame(team_id=TEAM_ID, game_pk=key, game_date=SLATE, status_state='final'))
    with pytest.raises(HistoricalEvidenceUnavailable, match='order_unresolved'):
        _last_completed_team_games(TEAM_ID, SLATE)


def test_next_day_recall_and_observation_cutoffs(app):
    _seed_team()
    at = datetime.combine(SLATE, datetime.min.time())
    old, _ = dated_bullpen(TEAM_ID, SLATE, at)
    recalled = Pitcher(mlb_id=722001, full_name='Next-day recall', team_id=TEAM_ID, active=True)
    db.session.add(recalled)
    db.session.flush()
    tomorrow = SLATE + timedelta(days=1)
    then = at + timedelta(days=1, hours=9)
    entries = [{'person': {'id': p.mlb_id}, 'position': {'abbreviation': 'RP'}}
               for p in Pitcher.query.all()]
    _record_view(TEAM_ID, 'active', tomorrow, {'records': entries, 'roster_sha256': _digest(entries)},
                 (then, then), True, None)
    assert recalled.id not in old
    assert dated_bullpen(TEAM_ID, SLATE, then)[0] == old
    assert recalled.id in dated_bullpen(TEAM_ID, tomorrow, then)[0]
    with pytest.raises(HistoricalEvidenceUnavailable):
        dated_bullpen(TEAM_ID, tomorrow, then - timedelta(seconds=1))


def test_incomplete_ingestion_withholds_new_edition(app):
    _seed_team()
    marker = PostgameProcessedGame.query.filter_by(mlb_game_pk=7002).one()
    marker.processing_status = 'incomplete'
    with pytest.raises(TeamStatePayloadRefused) as error:
        build_team_state_payload(_source(), version=TEAM_STATE_LATEST)
    assert 'game_ingestion_unproven' in error.value.eligibility.reasons


def test_persisted_publication_addenda_are_scoped():
    assert 'once for three outs' in historical_card_notice('45f198750c31443ca89cf223bc3a6b8b')
    assert 'three-game population differs' in historical_card_notice('423cdb2d00184d26a15f7dcdb1e6f526')
    assert historical_card_notice('unrelated') is None


def test_frozen_readiness_population_must_match_dated_roster(app):
    from dataclasses import replace

    _seed_team()
    source = replace(_source(), readiness_membership={
        'team_id': TEAM_ID, 'member_pitcher_ids': [999999],
        'membership_reference_date': SLATE.isoformat(),
        'availability_reference_date': (SLATE + timedelta(days=1)).isoformat(),
    })
    with pytest.raises(TeamStatePayloadRefused) as error:
        build_team_state_payload(source, version=TEAM_STATE_LATEST)
    assert 'readiness_and_dated_roster_disagree' in error.value.eligibility.reasons


@pytest.mark.parametrize('damage', [
    'missing_observation', 'unknown_observation', 'unknown_games', 'reversed_games',
    'different_cutoff', 'different_population', 'altered_outs', 'wrong_source',
])
def test_draft_sealing_rejects_unproven_historical_window(app, damage):
    from models.share_artifact import ShareArtifactLifecycleError
    from services.share_artifacts import build_share_artifact_draft, publish_share_artifact

    _seed_team()
    payload = build_team_state_payload(_source(), version=TEAM_STATE_LATEST)
    kwargs = payload.to_share_artifact_kwargs()
    card = kwargs['payload']['card']
    window = card['evidence_window']
    if damage == 'missing_observation':
        del window['active_roster_observation_id']
    elif damage == 'unknown_observation':
        window['active_roster_observation_id'] = 888888
    elif damage == 'unknown_games':
        window['game_pks'] = [987653, 987652, 987651]
    elif damage == 'reversed_games':
        window['game_pks'].reverse()
    elif damage == 'different_cutoff':
        window['source_publication_cutoff'] = '2026-07-25T00:00:00Z'
    elif damage == 'different_population':
        window['member_pitcher_ids'] = [99999]
    elif damage == 'altered_outs':
        card['reliever_evidence'][0]['recorded_outs'] = 999
    elif damage == 'wrong_source':
        kwargs['source_snapshot_id'] = 99999
    draft = build_share_artifact_draft(**kwargs)
    with pytest.raises(ShareArtifactLifecycleError, match='dated roster and game evidence'):
        publish_share_artifact(draft)
    assert draft.lifecycle_state == 'draft'
