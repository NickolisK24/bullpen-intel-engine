"""Read frozen Team Board inputs from the selected Dashboard row.

Only PostgreSQL has the row-version token used here. A hit saves transferring
and decoding the league document, never the lookup of the publication itself.
"""

import json
from datetime import datetime
from types import SimpleNamespace
from typing import NamedTuple

import msgspec
from flask import current_app
from sqlalchemy import String, Text, and_, case, cast, literal_column
from sqlalchemy.exc import SQLAlchemyError

from models.dashboard_snapshot import DashboardSnapshot
from services import dashboard_snapshot as dashboards
from utils.db import db


class _Boards(msgspec.Struct):
    contract: str
    data_through: str
    by_team_id: dict[str, msgspec.Raw]
    frozen_team_state_by_team_id: dict[str, msgspec.Raw]


class _Source(msgspec.Struct):
    freshness: msgspec.Raw
    trusted_team_boards: _Boards


class _CachedSource(NamedTuple):
    snapshot_id: int
    row_version: str
    team_key: str | None
    source: _Source


_DECODER = msgspec.json.Decoder(_Source)
_CACHE_KEY = 'team_board_snapshot_source'
# One immutable source per Flask worker. Oversized publications retain at most
# one team's inputs, so the core-to-details handoff can still benefit.
_MAX_BYTES = 16 * 1024 * 1024


def _project(source, key):
    boards = source.trusted_team_boards
    team = boards.by_team_id.get(key)
    receipt = boards.frozen_team_state_by_team_id.get(key)
    return {
        'freshness': msgspec.json.decode(source.freshness),
        'trusted_team_boards': {
            'contract': boards.contract, 'data_through': boards.data_through,
            'by_team_id': {key: msgspec.json.decode(team)} if team is not None else {},
            'frozen_team_state_by_team_id': (
                {key: msgspec.json.decode(receipt)} if receipt is not None else {}
            ),
        },
    }


def _read(query, team_id):
    key = str(team_id)
    cache = current_app.extensions.get(_CACHE_KEY)
    version = cast(literal_column('dashboard_snapshots.xmin'), String)
    document = cast(DashboardSnapshot.payload, Text)
    reusable = cache is not None and cache.team_key in (None, key)
    if reusable:
        # Capture the entry before the query. A concurrent request may replace
        # the worker's entry but cannot change the source used by this request.
        same_row = and_(DashboardSnapshot.id == cache.snapshot_id, version == cache.row_version)
        document = case((same_row, None), else_=document)
    row = query.with_entities(
        DashboardSnapshot.id, DashboardSnapshot.snapshot_type, DashboardSnapshot.sync_run_id,
        DashboardSnapshot.status, DashboardSnapshot.error_message, DashboardSnapshot.is_published,
        DashboardSnapshot.published_at, DashboardSnapshot.payload_version, DashboardSnapshot.data_through,
        DashboardSnapshot.availability_reference_date, DashboardSnapshot.snapshot_generated_at,
        version.label('row_version'), document.label('document'),
    ).first()
    if row is None:
        return None
    values = row._asdict()
    raw = values.pop('document')
    token = values.pop('row_version')
    if reusable and row.id == cache.snapshot_id and token == cache.row_version:
        payload = _project(cache.source, key)
    elif raw is None:
        payload = None
    else:
        encoded = raw.encode('utf-8')
        try:
            source = _DECODER.decode(encoded)
        except msgspec.DecodeError:
            # Legacy per-team receipts require looking across the entire club
            # map. Preserve the owner's original missing/malformed semantics.
            payload = json.loads(raw)
        else:
            payload = _project(source, key)
            if len(encoded) <= _MAX_BYTES:
                current_app.extensions[_CACHE_KEY] = _CachedSource(row.id, token, None, source)
            else:
                compact = msgspec.json.encode(payload)
                if len(compact) <= _MAX_BYTES:
                    current_app.extensions[_CACHE_KEY] = _CachedSource(
                        row.id, token, key, _DECODER.decode(compact),
                    )
    return SimpleNamespace(**values, payload=payload)


class ExpiredBoardPublication(Exception):
    """A successful club selector read refused by the workload freshness gate."""

    def __init__(self, snapshot, team_id):
        stale, unavailable = dashboards.sync_metadata.freshness_thresholds()
        self.evidence = {
            'stale_after_days': stale, 'unavailable_after_days': unavailable,
            'reason': 'dashboard_snapshot_freshness_fail_closed',
            'team_id': team_id,
            'snapshot_id': snapshot.id,
            'sync_run_id': snapshot.sync_run_id,
            'data_through': snapshot.data_through.isoformat(),
            'availability_reference_date': snapshot.availability_reference_date.isoformat(),
        }


def latest_team_board_snapshot(team_id, *, explain_expiry=False):
    from services.mlb_club_directory import MLB_TEAM_IDS
    from services.public_serving_authority import TEAM_BOARD_PACKAGE_CONTRACT

    try:
        if db.session.get_bind().dialect.name == 'postgresql':
            snapshot = _read(dashboards._latest_dashboard_snapshot_query(
                dashboards.SNAPSHOT_TYPE_BULLPEN_DASHBOARD,
            ), team_id)
        else:
            snapshot = dashboards.get_latest_dashboard_snapshot()
    except SQLAlchemyError as exc:
        db.session.rollback()
        current_app.logger.warning('Could not read Team Board snapshot: %s', exc)
        return None

    reason = dashboards.snapshot_unavailable_reason(snapshot)
    if reason is None:
        return snapshot
    if explain_expiry and reason == 'dashboard_snapshot_freshness_fail_closed' and team_id in MLB_TEAM_IDS:
        package = snapshot.payload.get('trusted_team_boards') or {}
        through = snapshot.data_through
        reference = snapshot.availability_reference_date
        from services.team_board_snapshot_team_state import receipt_value
        from services.team_state_public_vocabulary import is_competition_withholding
        present, state = receipt_value(snapshot, team_id)
        if (present and state and (state.get('available') is True or is_competition_withholding(state))
                and isinstance(snapshot.published_at, datetime) and isinstance(snapshot.snapshot_generated_at, datetime)
                and through and reference and reference >= through
                and type(snapshot.id) is int and snapshot.id > 0
                and type(snapshot.sync_run_id) is int and snapshot.sync_run_id > 0
                and dashboards._data_through_from_payload(snapshot.payload) == through
                and dashboards._availability_reference_date_from_payload(snapshot.payload) == reference
                and package.get('contract') == TEAM_BOARD_PACKAGE_CONTRACT
                and package.get('data_through') == through.isoformat()
                and (package.get('by_team_id', {}).get(str(team_id), {}).get('team') or {}).get('team_id') == team_id):
            raise ExpiredBoardPublication(snapshot, team_id)
    return None


def exact_team_board_snapshot(snapshot_id, team_id, session):
    query = session.query(DashboardSnapshot).filter(DashboardSnapshot.id == snapshot_id)
    if session.get_bind().dialect.name != 'postgresql':
        return query.one_or_none()
    return _read(query, team_id)
