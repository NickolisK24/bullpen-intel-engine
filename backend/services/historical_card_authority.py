"""As-of authorities used only when freezing a Team State card."""
from collections import defaultdict
from datetime import timedelta
from types import SimpleNamespace

from sqlalchemy import text
from utils.db import db

from models.game_log import GameLog
from models.pitcher import Pitcher
from models.source_observation import SourceObservation, SourceSubject
from services.bullpen_eligibility import PITCHING_POSITIONS
from services.pitcher_role import ROLE_WINDOW_DAYS
from services.primary_roster_inputs import _digest
from services.role_authority import ROLE_UNKNOWN, classify_role, role_authority_enabled
from services.roster_evidence import roster_entry_player_id
from services.roster_status_sync import roster_entry_position


class HistoricalEvidenceUnavailable(ValueError):
    """The historical population cannot support a published claim."""


def _dated_roster(team_id, day, cutoff):
    if db.engine.dialect.name == 'postgresql' and db.session.execute(
        text("SELECT current_user = 'baseballos_v3_publisher'")
    ).scalar_one():
        return db.session.execute(text('''
            SELECT id, is_authoritative, completeness, record_count, fingerprint, content_hash, payload_json
            FROM sync_v3_control.historical_active_rosters
            WHERE team_id=:team AND baseball_date=:day AND observed_at<=:cutoff
            ORDER BY observed_at DESC, version_number DESC, id DESC LIMIT 1
        '''), dict(team=team_id, day=day, cutoff=cutoff)).first()
    observation = (
        SourceObservation.query.join(SourceSubject)
        .filter(SourceSubject.provider == 'mlb_stats_api', SourceSubject.source_domain == 'roster',
                SourceSubject.endpoint == f'/teams/{team_id}/roster',
                SourceSubject.subject_key == f'primary:{team_id}:active',
                SourceSubject.baseball_date == day, SourceObservation.observed_at <= cutoff)
        .order_by(SourceObservation.observed_at.desc(), SourceObservation.version_number.desc(), SourceObservation.id.desc())
        .first()
    )
    if observation is None:
        return None
    artifact = observation.payload_artifact
    if observation.subject.request_parameters != {'rosterType': 'active', 'date': day.isoformat()}:
        raise HistoricalEvidenceUnavailable('dated_active_roster_integrity')
    return SimpleNamespace(id=observation.id, is_authoritative=observation.is_authoritative,
                           completeness=observation.completeness, record_count=observation.record_count,
                           fingerprint=observation.fingerprint, content_hash=artifact.content_hash if artifact else None,
                           payload_json=artifact.payload_json if artifact else None)


def dated_bullpen(team_id, day, cutoff):
    if cutoff is None or not role_authority_enabled():
        raise HistoricalEvidenceUnavailable('historical_role_or_publication_boundary_missing')
    observation = _dated_roster(team_id, day, cutoff)
    if not observation or not observation.is_authoritative or observation.completeness != 'complete':
        raise HistoricalEvidenceUnavailable('dated_active_roster_incomplete')
    payload = observation.payload_json
    entries = payload.get('records') if isinstance(payload, dict) else None
    if (not isinstance(entries, list) or not entries or len(entries) != observation.record_count
            or _digest(entries) != payload.get('roster_sha256')
            or _digest(payload) != observation.content_hash or observation.content_hash != observation.fingerprint):
        raise HistoricalEvidenceUnavailable('dated_active_roster_integrity')
    positions = {}
    for entry in entries:
        if not isinstance(entry, dict):
            raise HistoricalEvidenceUnavailable('dated_roster_identity_unresolved')
        mlb_id = roster_entry_player_id(entry)
        position = roster_entry_position(entry)
        if not mlb_id or not position or mlb_id in positions:
            raise HistoricalEvidenceUnavailable('dated_roster_identity_unresolved')
        positions[mlb_id] = position
    pitching = {pid: pos for pid, pos in positions.items() if pos in PITCHING_POSITIONS or pos == '1'}
    pitchers = Pitcher.query.filter(Pitcher.mlb_id.in_(pitching)).all()
    if {p.mlb_id for p in pitchers} != set(pitching):
        raise HistoricalEvidenceUnavailable('dated_pitcher_identity_missing')
    logs = defaultdict(list)
    for log in GameLog.query.filter(
        GameLog.pitcher_id.in_([p.id for p in pitchers]),
        GameLog.game_date.between(day - timedelta(days=ROLE_WINDOW_DAYS), day),
        GameLog.created_at <= cutoff,
    ).order_by(GameLog.game_date.desc(), GameLog.id).all():
        if log.last_stat_correction_at and log.last_stat_correction_at > cutoff:
            raise HistoricalEvidenceUnavailable('dated_role_line_corrected_after_boundary')
        logs[log.pitcher_id].append(log)
    members = set()
    for pitcher in pitchers:
        position = pitching[pitcher.mlb_id]
        role = classify_role(SimpleNamespace(position='P' if position == '1' else position),
                             logs[pitcher.id], reference_date=day)
        if role['role'] == ROLE_UNKNOWN:
            raise HistoricalEvidenceUnavailable('dated_pitcher_role_unresolved')
        if role['eligible']:
            members.add(pitcher.id)
    if not members:
        raise HistoricalEvidenceUnavailable('dated_bullpen_population_unresolved')
    return members, observation.id


def verify_draft_evidence(artifact, sealed_at, session):
    """Reconcile a staged card against its persisted source and dated observations."""
    from models.dashboard_snapshot import DashboardSnapshot
    from models.team_progressive_publication import TeamProgressivePublication
    from services.team_state_card_metrics import build_team_state_card_metrics
    from services.availability_reference_date import trusted_slate_reference_dates

    if artifact.subject_type == 'team_progressive':
        source = session.query(
            TeamProgressivePublication.created_at, TeamProgressivePublication.data_through,
            TeamProgressivePublication.source_sync_run_id, TeamProgressivePublication.availability_reference_date,
        ).filter_by(id=artifact.source_snapshot_id, team_id=artifact.team_id, trusted=True).first()
    elif artifact.subject_type is None:
        source = session.query(
            DashboardSnapshot.published_at, DashboardSnapshot.data_through, DashboardSnapshot.sync_run_id,
            DashboardSnapshot.availability_reference_date,
        ).filter_by(id=artifact.source_snapshot_id, snapshot_type='bullpen_dashboard', status='ready',
                    is_published=True).first()
    else:
        source = None
    if not source or not source[0] or source[0] > sealed_at or source[1] != artifact.product_date:
        raise HistoricalEvidenceUnavailable('dated_source_publication_unresolved')
    cutoff, day, sync_run_id, availability = source
    document = artifact.payload or {}
    authority = document.get('authority') or {}
    if (authority.get('source_snapshot_id') != artifact.source_snapshot_id
            or sync_run_id != artifact.source_sync_run_id or authority.get('source_sync_run_id') != sync_run_id
            or authority.get('published_at') != cutoff.isoformat() or authority.get('data_through') != day.isoformat()
            or (document.get('team') or {}).get('team_id') != artifact.team_id):
        raise HistoricalEvidenceUnavailable('source_publication_identity_mismatch')
    card = document.get('card') or {}
    window = card.get('evidence_window') or {}
    expected = build_team_state_card_metrics(
        artifact.team_id, reference_date=day, publication_cutoff=cutoff,
        availability_reference_date=trusted_slate_reference_dates(day, availability)[1],
        readiness_membership={'team_id': artifact.team_id, 'member_pitcher_ids': window.get('member_pitcher_ids'),
                              'membership_reference_date': day.isoformat(),
                              'availability_reference_date': window.get('availability_reference_date')},
    )
    if any(card.get(key) != value for key, value in expected.items()):
        raise HistoricalEvidenceUnavailable('draft_evidence_differs_from_dated_authority')
