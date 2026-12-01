from copy import deepcopy
from datetime import date
from pathlib import Path
from types import SimpleNamespace

import pytest
from flask import Flask
from tests.test_schedule_ingestion import fenced_app, fenced_database_url  # noqa: F401

import api.team_board_v2 as team_board_v2_api
import services.public_serving_authority as public_authority
from services.public_team_relief_work import _date_group
from services.team_board_v2 import (
    ACTIVE_BULLPEN_POPULATION_BASIS,
    CAPABILITY,
    CONTRACT_VERSION,
    OFF_ACTIVE_COUNT_AUTHORITY,
    OFF_ACTIVE_COUNT_CONTRACT,
    OFF_ACTIVE_COUNT_EXCLUDED_CATEGORIES,
    OFF_ACTIVE_COUNT_POPULATION_BASIS,
    OFF_ACTIVE_COUNT_QUALIFYING_CATEGORIES,
    RECENT_USAGE_POPULATION_BASIS,
    RECENTLY_USED_ARMS_CONTRACT,
    RECENTLY_USED_ARMS_WINDOW_DAYS,
    RECENTLY_USED_ARMS_WINDOW_POLICY,
    RECENT_RELIEF_WORK_POPULATION_BASIS,
    ROLES_DEPLOYMENT_POPULATION_BASIS,
    ROTATION_IMPACT_POPULATION_BASIS,
    WORKLOAD_OVERVIEW_POPULATION_BASIS,
    build_team_board_core_payload,
    build_team_board_details_payload,
    build_team_board_v2_payload,
    unavailable_section,
)
from services.team_board_delivery import (
    TeamBoardIdentityMismatch,
    build_team_board_identity,
    normalize_team_board_identity,
    require_matching_team_board_identity,
    resolve_team_board_snapshot,
)
from services.public_recent_transactions import POPULATION_BASIS as RECENT_TRANSACTIONS_POPULATION_BASIS


TEAM = {
    'team_id': 1,
    'team_name': 'Example Club',
    'team_abbreviation': 'EX',
}


@pytest.fixture
def client(monkeypatch):
    app = Flask(__name__)
    app.register_blueprint(team_board_v2_api.team_board_v2_bp, url_prefix='/api/bullpen')
    monkeypatch.setattr(
        team_board_v2_api,
        'latest_team_board_snapshot',
        lambda team_id, **kwargs: _snapshot(),
    )
    return app.test_client()
TEAM_STATE = {
    'contract': 'public_team_state_v1',
    'available': True,
    'public_state': 'fresh',
    'public_label': 'Fresh',
    'summary': 'Canonical Team State summary.',
    'outcome': 'available',
    'unavailable_message': None,
    'reason_code': None,
    'data_through': '2026-08-16',
}
ROTATION = {
    'capability': 'rotation_support_pressure_v1',
    'version': '2026-06-18.phase2',
    'status': 'neutral',
    'reference_date': '2026-08-16',
    'starter_avg_innings': 5.33,
    'bullpen_innings_required': 8.0,
    'short_start_rate': 0.25,
    'summary': 'The rotation averaged 5.3 innings per start over the last 7 days, requiring 8.0 bullpen innings.',
    'limitations': [],
}
ARM = {
    'pitcher_id': 7,
    'name': 'Example Arm',
    'availability_status': 'Monitor',
    'availability_public_label': 'On Watch',
    'confidence': 'high',
    'short_reason': 'Recent workload needs a check',
    'last_appearance': {'date': '2026-08-15', 'pitches': 18},
    'last_workload_appearance': {'date': '2026-08-15', 'pitches': 18},
    'workload_facts': {
        'days_since_last_appearance': 1,
        'appearances_last_7': 2,
        'pitches_last_7_days': None,
        'back_to_back': False,
    },
    'data_state': 'fresh',
    'reasons': ['Worked yesterday'],
    'limitations': [],
    'pitcher_labels': {
        'role': {'key': 'bridge_arm', 'label': 'Setup Arm'},
        'read': {'key': 'monitor', 'label': 'On Watch'},
    },
    'public_role_read': {
        'key': 'bridge_arm',
        'label': 'Setup Arm',
        'headline': 'Setup / Bridge Pattern',
        'reason': 'Observed usage supports this role read.',
        'evidence': [],
    },
    'roster_status': {'status': 'active'},
    'visibility': {'is_visible_by_default': True},
}


def _off_active_entry(
    pitcher_id=8,
    name='Off-Active Arm',
    *,
    status='IL_60',
    category='injured_list',
):
    return {
        'pitcher_id': pitcher_id,
        'name': name,
        'roster_status': status,
        'roster_status_label': '60-Day IL',
        'roster_status_category': category,
        'roster_status_category_label': 'Injured list',
        'availability': None,
        'reason': 'Off the active roster.',
    }


def _roster_authority(*, off_active=None, claims_available=True, through='2026-08-16'):
    off_active = (
        [_off_active_entry()]
        if off_active is None
        else deepcopy(off_active)
    )
    category_counts = {
        'active': 1,
        'injured_list': 0,
        'optioned_or_minors': 0,
        'forty_man_not_active': 0,
        'restricted_or_special_list': 0,
        'non_roster_depth': 0,
        'unknown': 0,
    }
    for entry in off_active:
        category = entry.get('roster_status_category')
        if category in category_counts:
            category_counts[category] += 1
    return {
        'capability': 'roster_authority_v1',
        'version': '2026-06-25.foundation',
        'invariant': True,
        'reference_date': through,
        'population': {
            'total_candidates': 1 + len(off_active),
            'known_count': 1 + len(off_active),
            'unknown_count': 0,
            'roster_status_coverage': 1.0,
        },
        'counts': {
            'bullpen_arms': 1,
            'inactive_roster_context_count': len(off_active),
            'roster_unknown_count': 0,
        },
        'category_counts': category_counts,
        'evidence': {
            'bullpen_arms': [{
                'pitcher_id': 7,
                'name': 'Example Arm',
                'roster_status': 'ACTIVE',
                'roster_status_category': 'active',
            }],
            'inactive_roster_context_count': off_active,
            'roster_unknown_count': [],
        },
        'readiness': {
            'claims_available': claims_available,
            'current_roster_claims_available': claims_available,
            'counts_withheld': not claims_available,
            'data_through': through,
            'reader_limitations': (
                []
                if claims_available
                else ['Current active-roster coverage could not be verified.']
            ),
        },
        'limitations': [],
    }


def _board(*, rotation=None, roster_authority=None):
    return {
        'capability': 'tonights_bullpen_board',
        'team': deepcopy(TEAM),
        'generated_at': '2026-08-17T12:00:00+00:00',
        'freshness': {'data_through': '2026-08-16'},
        'team_state': deepcopy(TEAM_STATE),
        'frozen_performance': _performance(),
        'frozen_roster_transactions': _frozen_roster_transactions(),
        'frozen_what_changed': _what_changed(),
        'frozen_recent_relief_work': _relief_work(),
        'publication_method_versions': {
            'bullpen_membership': 'team_board_default_bullpen_membership_v1',
            'rest_status': 'rest_status_v1',
            'workload_windows': 'workload_windows_v1',
            'deployment_profile': 'deployment_profile_v1',
            'rotation_impact': 'rotation_support_pressure_v1',
        },
        'groups': [
            {'status': 'Available', 'count': 0, 'pitchers': []},
            {'status': 'Monitor', 'count': 1, 'pitchers': [deepcopy(ARM)]},
            {'status': 'Avoid', 'count': 0, 'pitchers': []},
            {'status': 'Unavailable', 'count': 0, 'pitchers': []},
        ],
        'total_pitchers': 1,
        'rest_status': {
            'available': True,
            'active_arm_count': 1,
            'rested_arm_count': 0,
            'worked_yesterday_count': 1,
            'back_to_back_count': 0,
            'summary': '0 of 1 active bullpen arm have at least one full day of rest.',
            'reason_code': None,
        },
        'rotation_support_pressure': deepcopy(rotation or ROTATION),
        'team_shape': {
            'workloadConcentration': {
                'key': 'workloadConcentration',
                'label': 'Some Workload Concentration',
                'summary': 'Two arms have carried 62% of the recent relief work across five bullpen arms.',
                'supportingCounts': {
                    'windowDays': 7,
                    'topSharePct': 62,
                    'topArmCount': 2,
                },
            },
        },
        'roster_authority': deepcopy(
            roster_authority if roster_authority is not None else _roster_authority()
        ),
        'limitations': ['Manager intent is not known.'],
    }


def _snapshot(snapshot_id=10):
    from datetime import datetime

    return SimpleNamespace(
        id=snapshot_id,
        sync_run_id=20,
        data_through=date(2026, 8, 16),
        availability_reference_date=date(2026, 8, 17),
        snapshot_generated_at=datetime(2026, 8, 17, 12, 0, 0),
        published_at=datetime(2026, 8, 17, 12, 1, 0),
        payload_version=1,
        payload={},
        status='ready',
        snapshot_type='bullpen_dashboard',
    )


def _relief_work():
    return {
        'capability': 'public_team_relief_work',
        'team': deepcopy(TEAM),
        'data_through': '2026-08-16',
        'scope_sentence': 'Covers appearances made for EX per official MLB game records.',
        'relief_by_date': [{
            'game_date': '2026-08-15',
            'appearances': [{
                'pitcher_id': 7,
                'pitcher_full_name': 'Example Arm',
                'mlb_game_pk': 123,
                'game_date': '2026-08-15',
                'innings_pitched_outs': 3,
                'innings_pitched': 1.0,
                'pitches_thrown': None,
                'opponent': 'Opponent Club',
                'opponent_abbreviation': 'OPP',
            }],
        }],
        'windows': {
            'window_7': {
                'through': '2026-08-16',
                'relief_appearances': 4,
                'pitchers_in_relief': 3,
                'pitches_total': None,
                'appearances_with_pitches': 3,
                'start_relief_unknown': 0,
                'pitches_sentence': 'Pitch count unavailable for 1 of 4 relief appearances; 52 pitches across the other 3.',
            },
            'window_14': {
                'through': '2026-08-16',
                'relief_appearances': 8,
                'pitchers_in_relief': 5,
                'pitches_total': 121,
                'appearances_with_pitches': 8,
                'start_relief_unknown': 0,
                'pitches_sentence': '121 pitches across those 8 relief appearances.',
            },
        },
    }


def _game_context():
    return {
        'capability': 'team_game_context',
        'team': deepcopy(TEAM),
        'available': True,
        'state': 'stored_game_log',
        'reference_date': '2026-08-16',
        'game_date': '2026-08-15',
        'opponent': 'Opponent Club',
        'missing_fields': ['home_away', 'scheduled_time'],
    }


def _recent_transactions(*, status='available', events=None, limitations=None):
    return {
        'capability': 'public_recent_transactions_v1',
        'version': '2026-08-20.rotation-roster',
        'population_basis': RECENT_TRANSACTIONS_POPULATION_BASIS,
        'status': status,
        'events': events if events is not None else [{
            'event_id': 'tx-1',
            'player_id': 7,
            'player_mlb_id': 700007,
            'player_name': 'Example Arm',
            'date': '2026-08-16',
            'type': 'recall',
            'label': 'Recalled',
            'description': 'Example Arm was recalled.',
        }],
        'window_start_date': '2026-08-10',
        'window_end_date': '2026-08-17',
        'represented_date': '2026-08-17',
        'limitations': limitations or [],
    }


def _frozen_roster_transactions():
    source = _recent_transactions()
    return {
        'contract': 'team_board_roster_transactions_v1',
        'team_board_package_contract': public_authority.TEAM_BOARD_PACKAGE_CONTRACT,
        'team_id': 1,
        'data_through': '2026-08-16',
        'population_basis': source['population_basis'],
        'status': source['status'],
        'window_start_date': source['window_start_date'],
        'window_end_date': '2026-08-16',
        'source_represented_date': '2026-08-16',
        'limitations': [],
        'events': [{
            **source['events'][0],
            'direction': 'addition',
            'source': 'mlb_stats_api:transactions',
            'evidence_status': 'complete',
            'current_roster': {
                'status': 'complete', 'membership': 'active',
                'label': 'Active bullpen',
            },
        }],
        'current_group': {
            'population_basis': 'trusted_team_boards.default_pitcher_ids',
            'active_count': 1, 'active_pitcher_ids': [7],
        },
        'off_active_recent_contributors': {
            'status': 'unavailable', 'window_days': 7, 'contributors': [],
        },
    }


def _performance(*, status='partial'):
    return {
        'capability': 'public_team_performance',
        'contract_version': 'public_team_performance_v1',
        'population_basis': 'represented_default_visible_active_bullpen',
        'status': status,
        'reason_code': 'additional_metrics_not_governed' if status == 'partial' else None,
        'through': '2026-08-16',
        'window': {
            'policy': 'current_mlb_regular_season_through_represented_date',
            'season': 2026,
            'start': '2026-01-01',
            'through': '2026-08-16',
        },
        'active_pitcher_count': 1,
        'pitchers_with_sample': 1,
        'relief_appearances': 36,
        'innings_pitched': '36.0',
        'capabilities': {
            name: {'status': 'unavailable', 'value': None}
            for name in ('k_bb_percent', 'home_runs_allowed', 'inherited_runner_context')
        },
        'metrics': [
            {
                'key': 'active_bullpen_era',
                'metric_id': 'M-001',
                'label': 'Active Bullpen ERA',
                'value': '3.00',
                'method_version': '1.1.0',
            },
            {
                'key': 'active_bullpen_whip',
                'metric_id': 'M-002',
                'label': 'Active Bullpen WHIP',
                'value': '1.08',
                'method_version': '1.0.0',
            },
        ],
        'sample_summary': 'Current regular season · 1 active arm · 1 with a sample · 36 relief appearances · 36.0 innings · Through Aug 16, 2026',
        'summary': 'Active Bullpen ERA is supporting context.',
        'limitations': ['Additional metrics are not governed.'],
    }


def _what_changed(*, state='no_changes'):
    return {
        'capability': 'what_changed_since_last_game',
        'state': state,
        'state_reason_codes': ['no_meaningful_changes_detected'],
        'comparison': {
            'current_game_date': '2026-08-16',
            'anchor_game_date': '2026-08-15',
        },
        'team_state_comparison': {'status': 'unchanged'},
        'rest_status_comparison': {'status': 'unchanged'},
        'pitcher_changes': [],
        'limitations': [],
    }


def test_contract_pins_version_and_preserves_canonical_owner_outputs():
    board = _board()
    relief = _relief_work()
    context = _game_context()
    originals = deepcopy((board, relief, context))

    payload = build_team_board_v2_payload(
        board,
        recent_relief_work=relief,
        recent_transactions=_recent_transactions(),
        game_context=context,
        performance=_performance(),
        what_changed=_what_changed(),
    )

    assert payload['capability'] == CAPABILITY
    assert payload['contract_version'] == CONTRACT_VERSION
    assert payload['team_state'] == TEAM_STATE
    assert payload['summary'] == TEAM_STATE['summary']
    assert payload['rotation_impact']['read'] == ROTATION
    assert payload['recent_transactions'] == _recent_transactions()
    assert payload['section_status']['recent_transactions']['status'] == 'available'
    assert payload['recent_relief_work']['read'] == relief
    assert payload['section_status']['recent_relief_work']['status'] == 'available'
    assert payload['game_context'] == context
    assert payload['performance'] == _performance()
    assert payload['section_status']['performance']['status'] == 'partial'
    assert payload['what_changed'] == _what_changed()
    assert payload['section_status']['what_changed'] == {
        'status': 'available',
        'reason_code': 'no_meaningful_changes_detected',
        'limitations': [],
        'represented_date': '2026-08-16',
        'source_state': 'no_changes',
    }
    assert payload['operating_state'] == {
        key: board.get(key)
        for key in (
            'team',
            'freshness',
            'team_state',
            'context',
            'roster_authority',
            'team_shape',
            'rotation_support_pressure',
            'limitations',
        )
    }
    assert (board, relief, context) == originals


@pytest.mark.parametrize(
    ('source_state', 'section_status'),
    [
        ('changes', 'available'),
        ('no_changes', 'available'),
        ('no_baseline', 'available'),
        ('stale', 'partial'),
        ('unavailable', 'unavailable'),
    ],
)
def test_what_changed_source_states_survive_composition(source_state, section_status):
    source = _what_changed(state=source_state)
    payload = build_team_board_v2_payload(_board(), what_changed=source)

    assert payload['what_changed'] == source
    assert payload['section_status']['what_changed']['source_state'] == source_state
    assert payload['section_status']['what_changed']['status'] == section_status


def test_active_bullpen_matches_legacy_population_and_preserves_unknowns():
    board = _board()
    payload = build_team_board_v2_payload(board, recent_relief_work=_relief_work())
    arms = payload['active_bullpen']['arms']

    legacy_ids = [
        card['pitcher_id']
        for group in board['groups']
        for card in group['pitchers']
    ]
    assert [arm['pitcher_id'] for arm in arms] == legacy_ids
    assert payload['active_bullpen']['population_basis'] == ACTIVE_BULLPEN_POPULATION_BASIS
    assert arms[0]['workload']['pitches_last_7_days'] is None
    assert arms[0]['workload']['back_to_back'] is False
    assert arms[0]['availability']['label'] == 'On Watch'
    assert arms[0]['public_role_read'] == ARM['public_role_read']
    assert set(arms[0]) == {
        'pitcher_id', 'name', 'public_role_read', 'public_labels', 'availability',
        'last_appearance', 'workload', 'roster_status', 'visibility', 'arm_context',
    }
    assert 'fatigue_score' not in repr(arms)
    assert '3_in_4' not in repr(arms)
    assert '4_in_6' not in repr(arms)


def test_roles_deployment_reuses_public_role_reads_in_governed_order():
    board = _board()
    roles = [
        ('coverage_arm', 'Coverage Arm'),
        ('limited_read', 'Role Unclear'),
        ('trust_arm', 'Trusted Arm'),
        ('bridge_arm', 'Setup Arm'),
        ('depth_arm', 'Middle Relief Arm'),
    ]
    cards = []
    for index, (key, label) in enumerate(roles, start=1):
        card = deepcopy(ARM)
        card['pitcher_id'] = index
        card['name'] = f'Arm {index}'
        card['public_role_read'] = {'key': key, 'label': label}
        card['pitcher_labels']['role'] = {'key': key, 'label': label}
        cards.append(card)
    board['groups'][1]['pitchers'] = cards
    board['groups'][1]['count'] = len(cards)
    board['total_pitchers'] = len(cards)

    payload = build_team_board_v2_payload(board)
    composition = payload['roles_deployment']

    assert composition['population_basis'] == ROLES_DEPLOYMENT_POPULATION_BASIS
    assert composition['arm_count'] == len(cards)
    assert composition['role_arm_count'] == len(cards)
    assert composition['missing_role_count'] == 0
    assert [role['role_key'] for role in composition['roles']] == [
        'trust_arm', 'bridge_arm', 'depth_arm', 'coverage_arm', 'limited_read',
    ]
    assert [role['label'] for role in composition['roles']] == [
        'Trusted Arm', 'Setup Arm', 'Middle Relief Arm', 'Coverage Arm', 'Role Unclear',
    ]
    assert [role['arm_count'] for role in composition['roles']] == [1, 1, 1, 1, 1]
    assert payload['section_status']['roles_deployment']['status'] == 'partial'
    assert composition['deployment_profile'] is None


def test_roles_deployment_matches_visible_active_population_and_preserves_missing_role():
    board = _board()
    missing = deepcopy(ARM)
    missing['pitcher_id'] = 8
    missing['name'] = 'Unknown Role Arm'
    missing['public_role_read'] = None
    missing['pitcher_labels']['role'] = {'key': 'trust_arm', 'label': 'Trusted Arm'}
    hidden = deepcopy(ARM)
    hidden['pitcher_id'] = 9
    hidden['visibility'] = {'is_visible_by_default': False}
    board['groups'][1]['pitchers'] = [missing, hidden]
    board['groups'][1]['count'] = 2
    board['total_pitchers'] = 1

    payload = build_team_board_v2_payload(board)
    composition = payload['roles_deployment']

    assert [arm['pitcher_id'] for arm in payload['active_bullpen']['arms']] == [8]
    assert composition['arm_count'] == 1
    assert composition['role_arm_count'] == 0
    assert composition['missing_role_count'] == 1
    assert composition['roles'] == []
    assert payload['section_status']['roles_deployment']['status'] == 'partial'
    assert payload['section_status']['roles_deployment']['reason_code'] == 'role_composition_limited'
    assert payload['active_bullpen']['arms'][0]['public_labels']['role']['label'] == 'Trusted Arm'


def test_roles_deployment_copies_canonical_observed_profile_without_inference():
    board = _board()
    card = board['groups'][1]['pitchers'][0]
    card.update({
        'saves': 12,
        'holds': 8,
        'inning_entered': 9,
        'multi_inning_appearances': 4,
        'leverage_index': 2.4,
        'role_movement': 'promoted',
    })

    deployment = {
        'contract': 'team_board_deployment_profile_carrier_v1',
        'status': 'complete',
        'data_through': '2026-08-20',
        'window_days': 14,
        'summary': 'One arm recorded a save or hold and one arm worked multiple innings.',
        'profiles': [{
            'pitcher_id': 1,
            'pitcher_name': 'Observed Arm',
            'saves': 0,
            'holds': 2,
            'multi_inning_appearances': 1,
            'appearances_analyzed': 3,
            'appearances_with_outs': 3,
            'summary': 'Observed Arm recorded 0 saves, 2 holds, and worked multiple innings in 1 of 3 relief appearances with recorded outs during the 14-day window.',
        }],
        'limitations': [],
    }
    board['frozen_roles_deployment'] = {
        'contract': 'team_board_public_deployment_context_v1',
        'deployment_profile': deployment,
        'profiles': [],
    }
    composition = build_team_board_v2_payload(
        board,
        recent_relief_work={'deployment_profile': {'summary': 'mutable value'}},
    )['roles_deployment']

    assert composition['roles'] == [{
        'role_key': 'bridge_arm',
        'label': 'Setup Arm',
        'arm_count': 1,
    }]
    assert composition['deployment_profile'] == deployment
    assert composition['frozen_public_deployment'] == board['frozen_roles_deployment']
    for forbidden in (
        'inning_entered', 'leverage', 'movement', 'trend', 'manager', 'prediction',
        'closer', 'fireman',
    ):
        assert forbidden not in repr(composition).lower()


def test_recent_usage_projects_existing_chronology_and_preserves_nulls():
    relief = _relief_work()
    relief['relief_by_date'].append({
        'game_date': '2026-08-14',
        'available': True,
        'appearances': [{
            'pitcher_id': 9,
            'pitcher_full_name': 'Second Arm',
            'mlb_game_pk': 122,
            'game_date': '2026-08-14',
            'innings_pitched_outs': 2,
            'pitches_thrown': 0,
            'opponent': None,
            'opponent_abbreviation': None,
        }],
    })

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)
    recent = payload['recent_usage']

    assert recent == {
        'population_basis': RECENT_USAGE_POPULATION_BASIS,
        'appearances': [
            {
                'pitcher_id': 7,
                'pitcher_name': 'Example Arm',
                'game_date': '2026-08-15',
                'opponent': 'Opponent Club',
                'opponent_abbreviation': 'OPP',
                'pitches_thrown': None,
                'outs_recorded': 3,
                'game_id': 123,
            },
            {
                'pitcher_id': 9,
                'pitcher_name': 'Second Arm',
                'game_date': '2026-08-14',
                'opponent': None,
                'opponent_abbreviation': None,
                'pitches_thrown': 0,
                'outs_recorded': 2,
                'game_id': 122,
            },
        ],
        'represented_date': '2026-08-16',
        'limitations': [],
    }
    assert payload['section_status']['recent_usage']['status'] == 'available'
    assert [row['pitcher_id'] for row in recent['appearances']] == [7, 9]
    for forbidden in ('3_in_4', '4_in_5', '4_in_6', 'fatigue', 'rest_quality'):
        assert forbidden not in repr(recent)


def test_recent_usage_scopes_source_limitations_without_partial_rows():
    relief = _relief_work()
    relief['relief_by_date'].insert(0, {
        'game_date': '2026-08-16',
        'unavailable': True,
        'sentence': 'August 16 — relief work is unavailable.',
        'appearances': [],
    })

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert [row['pitcher_id'] for row in payload['recent_usage']['appearances']] == [7]
    assert payload['section_status']['recent_usage'] == {
        'status': 'partial',
        'reason_code': 'recent_usage_reconciliation_limited',
        'limitations': ['August 16 — relief work is unavailable.'],
        'represented_date': '2026-08-16',
    }
    assert payload['recently_used_arms']['value'] is None
    assert payload['recently_used_arms']['reason_code'] == (
        'recent_relief_work_incomplete'
    )
    assert payload['rest_status'] == _board()['rest_status']


def test_recent_relief_work_status_recognizes_reconciled_withheld_groups():
    relief = _relief_work()
    relief['relief_by_date'].insert(0, {
        'game_date': '2026-08-16',
        'unavailable': True,
        'sentence': 'August 16 — relief work is unavailable.',
        'appearances': [],
    })

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert payload['recent_relief_work']['read'] == relief
    assert payload['section_status']['recent_relief_work'] == {
        'status': 'partial',
        'reason_code': 'relief_work_reconciliation_limited',
        'limitations': [],
        'represented_date': '2026-08-16',
    }


def test_recent_usage_distinguishes_missing_anchor_from_empty_population():
    unavailable = _relief_work()
    unavailable['data_through'] = None
    unavailable['relief_by_date'] = []
    empty = _relief_work()
    empty['relief_by_date'] = []

    unavailable_payload = build_team_board_v2_payload(
        _board(), recent_relief_work=unavailable
    )
    empty_payload = build_team_board_v2_payload(_board(), recent_relief_work=empty)

    assert unavailable_payload['section_status']['recent_usage'] == unavailable_section(
        'recent_usage_unavailable'
    )
    assert empty_payload['section_status']['recent_usage']['status'] == 'available'
    assert empty_payload['recent_usage']['appearances'] == []


def test_recently_used_arms_counts_distinct_current_arms_in_inclusive_three_day_window():
    board = _board()
    cards = []
    for pitcher_id in (7, 8, 9):
        card = deepcopy(ARM)
        card['pitcher_id'] = pitcher_id
        card['name'] = f'Active Arm {pitcher_id}'
        cards.append(card)
    off_active = deepcopy(ARM)
    off_active['pitcher_id'] = 10
    off_active['name'] = 'Off Active Arm'
    off_active['roster_status'] = {'status': '15-day injured list'}
    off_active['visibility'] = {'is_visible_by_default': False}
    board['groups'][1]['pitchers'] = [*cards, off_active]
    board['groups'][1]['count'] = 4
    board['total_pitchers'] = 3

    relief = _relief_work()
    relief['relief_by_date'] = [
        {
            'game_date': '2026-08-16',
            'appearances': [
                {'pitcher_id': 7},
                {'pitcher_id': 7},
                {'pitcher_id': 10},
            ],
        },
        {
            'game_date': '2026-08-14',
            'appearances': [{'pitcher_id': 8}],
        },
        {
            'game_date': '2026-08-13',
            'appearances': [{'pitcher_id': 9}],
        },
    ]

    payload = build_team_board_v2_payload(board, recent_relief_work=relief)
    read = payload['recently_used_arms']

    assert read == {
        'contract': RECENTLY_USED_ARMS_CONTRACT,
        'status': 'available',
        'reason_code': None,
        'value': 2,
        'window_days': RECENTLY_USED_ARMS_WINDOW_DAYS,
        'window_label': 'Last 3 days',
        'window_start': '2026-08-14',
        'through': '2026-08-16',
        'window_policy': RECENTLY_USED_ARMS_WINDOW_POLICY,
        'population_basis': ACTIVE_BULLPEN_POPULATION_BASIS,
        'appearance_population_basis': RECENT_USAGE_POPULATION_BASIS,
        'summary': (
            '2 current active bullpen arms appeared in relief during the last 3 days.'
        ),
    }
    assert payload['section_status']['recently_used_arms']['status'] == 'available'


def test_recently_used_arms_accepts_the_actual_successful_producer_group_shape():
    log = SimpleNamespace(
        game_date=date(2026, 8, 15),
        mlb_game_pk=123,
        appearance_team_id=1,
        opponent='Opponent Club',
        opponent_abbreviation='OPP',
        innings_pitched=1.0,
        innings_pitched_outs=3,
        pitches_thrown=18,
        strikeouts=1,
        walks=0,
        hits_allowed=0,
        runs_allowed=0,
        save=False,
        hold=False,
        blown_save=False,
        win=False,
        loss=False,
        save_situation=False,
    )
    pitcher = SimpleNamespace(
        id=7,
        mlb_id=700007,
        full_name='Example Arm',
        roster_status='active',
        active=True,
    )
    group = _date_group(log.game_date, [(log, pitcher)])
    relief = _relief_work()
    relief['relief_by_date'] = [group]

    assert 'available' not in group
    assert 'unavailable' not in group
    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)
    assert payload['recently_used_arms']['status'] == 'available'
    assert payload['recently_used_arms']['value'] == 1


def test_recently_used_arms_keeps_explicit_available_true_compatibility():
    relief = _relief_work()
    relief['relief_by_date'][0]['available'] = True

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert payload['recently_used_arms']['status'] == 'available'
    assert payload['recently_used_arms']['value'] == 1


@pytest.mark.parametrize(
    ('status_fields', 'reason_code'),
    [
        ({'available': False}, 'recent_relief_work_incomplete'),
        ({'unavailable': True}, 'recent_relief_work_incomplete'),
        (
            {'available': True, 'unavailable': True},
            'recent_relief_work_invalid',
        ),
        ({'available': 'true'}, 'recent_relief_work_invalid'),
        ({'available': 1}, 'recent_relief_work_invalid'),
        ({'unavailable': 'false'}, 'recent_relief_work_invalid'),
    ],
)
def test_recently_used_arms_fails_closed_for_negative_or_invalid_group_status(
    status_fields,
    reason_code,
):
    relief = _relief_work()
    relief['relief_by_date'][0].update(status_fields)

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert payload['recently_used_arms']['status'] == 'unavailable'
    assert payload['recently_used_arms']['value'] is None
    assert payload['recently_used_arms']['reason_code'] == reason_code
    assert payload['rest_status']['available'] is True
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7


def test_recently_used_arms_empty_authoritative_window_is_zero():
    relief = _relief_work()
    relief['relief_by_date'] = []

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert payload['recently_used_arms']['value'] == 0
    assert payload['recently_used_arms']['status'] == 'available'
    assert payload['recently_used_arms']['summary'].startswith(
        '0 current active bullpen arms'
    )


@pytest.mark.parametrize(
    ('mutate', 'reason_code'),
    [
        (
            lambda relief: relief['relief_by_date'].insert(0, {
                'game_date': '2026-08-17',
                'available': True,
                'appearances': [{'pitcher_id': 7}],
            }),
            'recent_relief_work_invalid',
        ),
        (
            lambda relief: relief.update({'unattributed_appearance_count': 1}),
            'recent_relief_work_attribution_incomplete',
        ),
        (
            lambda relief: relief.update({'data_through': '2026-08-15'}),
            'recent_relief_work_reference_mismatch',
        ),
    ],
)
def test_recently_used_arms_fails_closed_without_suppressing_other_reads(
    mutate,
    reason_code,
):
    relief = _relief_work()
    mutate(relief)

    payload = build_team_board_v2_payload(_board(), recent_relief_work=relief)

    assert payload['recently_used_arms']['value'] is None
    assert payload['recently_used_arms']['status'] == 'unavailable'
    assert payload['recently_used_arms']['reason_code'] == reason_code
    assert payload['rest_status']['available'] is True
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7


def test_off_active_count_projects_the_canonical_roster_population_and_reconciles_evidence():
    categories = list(OFF_ACTIVE_COUNT_QUALIFYING_CATEGORIES)
    entries = [
        _off_active_entry(
            20 + index,
            f'Off-Active Arm {index}',
            status=(
                'IL_60', 'OPTIONED', '40_MAN_ONLY', 'RESTRICTED', 'NON_ROSTER'
            )[index],
            category=category,
        )
        for index, category in enumerate(categories)
    ]
    transactions = _recent_transactions(events=[
        {
            'event_id': f'historical-{index}',
            'player_id': entries[index % len(entries)]['pitcher_id'],
            'player_name': entries[index % len(entries)]['name'],
            'date': '2026-07-01',
            'type': 'option',
            'label': 'Optioned',
            'description': 'Historical transaction context.',
        }
        for index in range(10)
    ])

    payload = build_team_board_v2_payload(
        _board(roster_authority=_roster_authority(off_active=entries)),
        recent_transactions=transactions,
    )
    read = payload['off_active_count']

    assert read == {
        'contract': OFF_ACTIVE_COUNT_CONTRACT,
        'status': 'available',
        'reason_code': None,
        'value': 5,
        'through': '2026-08-16',
        'population_basis': OFF_ACTIVE_COUNT_POPULATION_BASIS,
        'authority': OFF_ACTIVE_COUNT_AUTHORITY,
        'roster_authority_version': '2026-06-25.foundation',
        'qualifying_roster_categories': categories,
        'excluded_roster_categories': list(OFF_ACTIVE_COUNT_EXCLUDED_CATEGORIES),
        'context_label': 'Current roster context',
        'summary': '5 bullpen arms are currently off the active roster.',
        'limitations': [],
    }
    assert payload['section_status']['off_active_count'] == {
        'status': 'available',
        'reason_code': None,
        'limitations': [],
        'represented_date': '2026-08-16',
    }
    assert read['value'] == len(
        payload['roster_context']['evidence']['inactive_roster_context_count']
    )
    assert payload['recent_transactions'] == transactions


def test_off_active_count_publishes_authoritative_zero_without_suppressing_other_summary_reads():
    payload = build_team_board_v2_payload(
        _board(roster_authority=_roster_authority(off_active=[])),
        recent_relief_work=_relief_work(),
    )

    assert payload['off_active_count']['status'] == 'available'
    assert payload['off_active_count']['value'] == 0
    assert payload['off_active_count']['summary'] == (
        '0 bullpen arms are currently off the active roster.'
    )
    assert payload['recently_used_arms']['value'] == 1
    assert payload['rest_status']['available'] is True


@pytest.mark.parametrize(
    ('mutate', 'reason_code'),
    [
        (
            lambda roster: roster['readiness'].update({
                'claims_available': False,
                'counts_withheld': True,
            }),
            'roster_authority_unavailable',
        ),
        (
            lambda roster: roster.update({'version': 'wrong-version'}),
            'roster_authority_incompatible',
        ),
        (
            lambda roster: (
                roster['readiness'].update({'data_through': None}),
                roster.update({'reference_date': None}),
            ),
            'roster_reference_date_unavailable',
        ),
        (
            lambda roster: (
                roster['evidence']['inactive_roster_context_count'].append(
                    deepcopy(roster['evidence']['inactive_roster_context_count'][0])
                ),
                roster['counts'].update({'inactive_roster_context_count': 2}),
                roster['category_counts'].update({'injured_list': 2}),
            ),
            'off_active_evidence_invalid',
        ),
        (
            lambda roster: roster['category_counts'].update({'injured_list': 0}),
            'off_active_categories_invalid',
        ),
        (
            lambda roster: (
                roster['counts'].update({'roster_unknown_count': 1}),
                roster['evidence']['roster_unknown_count'].append({
                    'pitcher_id': 99,
                    'name': 'Roster Pending Arm',
                }),
                roster['limitations'].append(
                    'Some bullpen candidates have an unconfirmed roster status.'
                ),
            ),
            'roster_status_incomplete',
        ),
        (
            lambda roster: roster['evidence']['bullpen_arms'].append({
                'pitcher_id': 8,
                'name': 'Off-Active Arm',
            }),
            'off_active_population_overlap',
        ),
    ],
)
def test_off_active_count_fails_closed_independently_for_unprovable_authority(
    mutate,
    reason_code,
):
    roster = _roster_authority()
    mutate(roster)

    payload = build_team_board_v2_payload(
        _board(roster_authority=roster),
        recent_relief_work=_relief_work(),
    )

    assert payload['off_active_count']['status'] == 'unavailable'
    assert payload['off_active_count']['value'] is None
    assert payload['off_active_count']['reason_code'] == reason_code
    assert payload['section_status']['off_active_count']['status'] == 'unavailable'
    assert payload['active_bullpen']['arm_count'] == 1
    assert payload['recently_used_arms']['value'] == 1
    assert payload['rest_status']['available'] is True


def test_workload_overview_projects_only_governed_windows_and_concentration():
    board = _board()
    relief = _relief_work()
    frozen = {
        'contract': 'team_board_workload_overview_v1',
        'data_through': '2026-08-16',
        'windows': {
            f'window_{days}': {
                metric: {'value': days, 'status': 'complete', 'reason_codes': []}
                for metric in ('pitches', 'appearances', 'outs')
            }
            for days in (3, 7, 14, 30)
        },
        'concentration_7_day': {'status': 'complete', 'top_3_share': 0.6},
        'trend_status': 'unavailable',
    }
    board['workload_overview'] = frozen
    board['workload_windows'] = relief['windows']

    payload = build_team_board_v2_payload(board, recent_relief_work=relief)
    workload = payload['workload_overview']

    assert workload['frozen_team_workload'] == frozen
    assert [item['window_days'] for item in workload['windows']] == [7, 14]
    assert workload['windows'][0]['pitches_total'] is None
    assert payload['section_status']['workload_overview']['status'] == 'partial'
    relief['windows']['window_7']['pitches_total'] = 999
    assert build_team_board_v2_payload(board, recent_relief_work=relief)[
        'workload_overview'
    ]['frozen_team_workload'] == frozen


def test_workload_overview_preserves_legitimate_zero_and_missing_metrics():
    board = _board()
    board['workload_overview'] = {
        'contract': 'team_board_workload_overview_v1',
        'windows': {
            f'window_{days}': {
                metric: {'value': 0, 'status': 'complete'}
                for metric in ('pitches', 'appearances', 'outs')
            }
            for days in (3, 7, 14, 30)
        },
        'concentration_7_day': {'status': 'complete'},
    }
    board['workload_overview']['windows']['window_14']['pitches'] = {
        'value': None, 'status': 'unknown',
    }
    board['workload_windows'] = _relief_work()['windows']
    payload = build_team_board_v2_payload(board, recent_relief_work=_relief_work())
    frozen = payload['workload_overview']['frozen_team_workload']
    assert frozen['windows']['window_7']['pitches']['value'] == 0
    assert frozen['windows']['window_14']['pitches']['value'] is None
    assert payload['section_status']['workload_overview']['status'] == 'partial'


def test_workload_overview_scopes_missing_parts_without_destroying_other_sections():
    board = _board()
    board['workload_overview'] = {
        'contract': 'team_board_workload_overview_v1',
        'windows': {'window_7': {'pitches': {'value': 21, 'status': 'complete'}}},
        'concentration_7_day': {'status': 'partial'},
    }
    relief = _relief_work()
    relief['windows'].pop('window_14')
    board['workload_windows'] = relief['windows']

    payload = build_team_board_v2_payload(board, recent_relief_work=relief)

    assert payload['section_status']['workload_overview']['status'] == 'partial'
    assert payload['workload_overview']['frozen_team_workload']['windows'][
        'window_7'
    ]['pitches']['value'] == 21
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['recent_usage']['appearances'][0]['pitcher_id'] == 7
    assert payload['rest_status']['available'] is True


def test_population_bases_do_not_claim_identical_cohorts():
    payload = build_team_board_v2_payload(_board(), recent_relief_work=_relief_work())

    assert payload['active_bullpen']['population_basis'] == ACTIVE_BULLPEN_POPULATION_BASIS
    assert payload['recent_relief_work']['population_basis'] == RECENT_RELIEF_WORK_POPULATION_BASIS
    assert payload['rotation_impact']['population_basis'] == ROTATION_IMPACT_POPULATION_BASIS
    assert len({
        payload['active_bullpen']['population_basis'],
        payload['recent_relief_work']['population_basis'],
        payload['rotation_impact']['population_basis'],
    }) == 3


def test_complete_rotation_read_is_available_and_real_limitations_remain_partial():
    available = build_team_board_v2_payload(_board())
    assert available['section_status']['rotation_impact'] == {
        'status': 'available',
        'reason_code': None,
        'limitations': [],
        'represented_date': '2026-08-16',
    }

    limited_rotation = deepcopy(ROTATION)
    limited_rotation['status'] = 'limited_read'
    limited_rotation['limitation_reasons'] = ['partial_source_coverage']
    limited_rotation['limitations'] = ['Some completed team games lack complete pitching splits.']
    partial = build_team_board_v2_payload(_board(rotation=limited_rotation))
    assert partial['section_status']['rotation_impact'] == {
        'status': 'partial',
        'reason_code': 'partial_source_coverage',
        'limitations': ['Some completed team games lack complete pitching splits.'],
        'represented_date': '2026-08-16',
    }


def test_optional_failure_keeps_independent_sections_available():
    payload = build_team_board_v2_payload(
        _board(rotation={}),
        recent_relief_work=None,
        game_context=_game_context(),
        section_errors={
            'rotation_impact': unavailable_section('rotation_impact_unavailable'),
            'recent_relief_work': unavailable_section('recent_relief_work_unavailable'),
        },
    )

    assert payload['team_state'] == TEAM_STATE
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['section_status']['active_bullpen']['status'] == 'available'
    assert payload['section_status']['rotation_impact']['status'] == 'unavailable'
    assert payload['section_status']['recent_relief_work']['status'] == 'unavailable'
    assert payload['section_status']['recent_usage'] == unavailable_section(
        'recent_usage_unavailable'
    )
    assert payload['section_status']['game_context']['status'] == 'available'


def test_recent_transactions_status_is_scoped_and_preserves_available_events():
    partial = _recent_transactions(
        status='partial',
        limitations=['Some verified transaction records are unavailable.'],
    )
    payload = build_team_board_v2_payload(
        _board(),
        recent_transactions=partial,
    )

    assert payload['recent_transactions']['events'][0]['event_id'] == 'tx-1'
    assert payload['section_status']['recent_transactions'] == {
        'status': 'partial',
        'reason_code': 'recent_transactions_limited',
        'limitations': ['Some verified transaction records are unavailable.'],
        'represented_date': '2026-08-17',
    }

    unavailable = build_team_board_v2_payload(
        _board(),
        recent_transactions=_recent_transactions(
            status='unavailable',
            events=[],
            limitations=['Recent official transaction records are unavailable.'],
        ),
    )
    assert unavailable['team_state'] == TEAM_STATE
    assert unavailable['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert unavailable['section_status']['recent_transactions'] == unavailable_section(
        'recent_transactions_unavailable',
        limitations=['Recent official transaction records are unavailable.'],
    )


def test_unavailable_team_state_remains_null_and_uses_governed_message():
    board = _board()
    board['team_state'] = {
        'contract': 'public_team_state_v1',
        'available': False,
        'public_state': None,
        'public_label': None,
        'summary': None,
        'outcome': 'data_limited',
        'unavailable_message': 'A current Team State read is not available.',
        'reason_code': 'data_limited',
        'data_through': '2026-08-16',
    }

    payload = build_team_board_v2_payload(board)

    assert payload['team_state'] == board['team_state']
    assert payload['summary'] is None
    assert payload['section_status']['team_state'] == {
        'status': 'unavailable',
        'reason_code': 'data_limited',
        'limitations': ['A current Team State read is not available.'],
        'represented_date': '2026-08-16',
    }


def test_route_composes_each_owner_once_without_frontend_derivation(client, monkeypatch):
    calls = {'board': 0, 'game': 0}

    def board(team_id, **_kwargs):
        calls['board'] += 1
        assert team_id == 1
        return _board()

    def game(team_id, reference_date=None):
        calls['game'] += 1
        assert team_id == 1
        assert reference_date.isoformat() == '2026-08-16'
        return _game_context()

    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', board)
    monkeypatch.setattr(team_board_v2_api, 'build_team_game_context', game)

    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    payload = response.get_json()
    assert calls == {'board': 1, 'game': 1}
    assert payload['contract_version'] == CONTRACT_VERSION
    assert payload['summary'] == TEAM_STATE['summary']
    assert payload['recently_used_arms']['value'] == 1
    assert payload['recently_used_arms']['window_label'] == 'Last 3 days'
    assert payload['what_changed'] == _what_changed()
    assert payload['recent_transactions'] == _frozen_roster_transactions()


def test_route_uses_frozen_what_changed_without_destroying_core(client, monkeypatch):
    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', lambda _team_id, **_kwargs: _board())
    monkeypatch.setattr(
        team_board_v2_api,
        'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )
    payload = client.get('/api/bullpen/teams/1/board-v2').get_json()
    assert payload['team_state'] == TEAM_STATE
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['recent_transactions'] == _frozen_roster_transactions()
    assert payload['what_changed'] == _what_changed()


def test_route_scopes_optional_failure_without_destroying_core(client, monkeypatch):
    missing_relief = _board()
    missing_relief['frozen_recent_relief_work'] = None
    monkeypatch.setattr(
        team_board_v2_api,
        'build_published_team_board',
        lambda _team_id, **_kwargs: missing_relief,
    )
    monkeypatch.setattr(
        team_board_v2_api,
        'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )

    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    payload = response.get_json()
    assert payload['team_state'] == TEAM_STATE
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['recent_relief_work']['read'] is None
    assert payload['section_status']['recent_relief_work'] == unavailable_section(
        'recent_relief_work_unavailable'
    )


def test_route_scopes_performance_failure_without_changing_other_sections(client, monkeypatch):
    missing_performance = _board()
    missing_performance['frozen_performance'] = None
    monkeypatch.setattr(
        team_board_v2_api,
        'build_published_team_board',
        lambda _team_id, **_kwargs: missing_performance,
    )
    monkeypatch.setattr(
        team_board_v2_api,
        'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )

    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    payload = response.get_json()
    assert payload['team_state'] == TEAM_STATE
    assert payload['performance'] is None
    assert payload['section_status']['performance'] == unavailable_section(
        'performance_unavailable'
    )


def test_route_uses_rotation_already_frozen_in_published_board(client, monkeypatch):
    calls = {'board': 0}

    def board(_team_id, **_kwargs):
        calls['board'] += 1
        return _board()

    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', board)
    monkeypatch.setattr(
        team_board_v2_api,
        'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )

    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    payload = response.get_json()
    assert calls == {'board': 1}
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['off_active_count']['value'] == 1
    assert payload['off_active_count']['context_label'] == 'Current roster context'
    assert payload['off_active_count']['summary'] == (
        '1 bullpen arm is currently off the active roster.'
    )
    assert payload['rotation_impact']['read'] == ROTATION


def test_route_missing_frozen_transaction_carrier_preserves_other_sections(client, monkeypatch):
    missing_transactions = _board()
    missing_transactions['frozen_roster_transactions'] = None
    monkeypatch.setattr(
        team_board_v2_api,
        'build_published_team_board',
        lambda _team_id, **_kwargs: missing_transactions,
    )
    monkeypatch.setattr(
        team_board_v2_api,
        'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )

    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    payload = response.get_json()
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert payload['rotation_impact']['read'] == ROTATION
    assert payload['section_status']['recent_transactions'] == unavailable_section(
        'recent_transactions_unavailable'
    )


def test_endpoint_is_get_only_and_composition_has_no_write_path():
    root = Path(__file__).resolve().parents[2]
    api_source = (root / 'backend/api/team_board_v2.py').read_text(encoding='utf-8')
    service_source = (root / 'backend/services/team_board_v2.py').read_text(encoding='utf-8')
    transactions_source = (root / 'backend/services/public_recent_transactions.py').read_text(encoding='utf-8')
    app_source = (root / 'backend/app.py').read_text(encoding='utf-8')

    assert "@team_board_v2_bp.route('/teams/<int:team_id>/board-v2', methods=['GET'])" in api_source
    assert 'snapshot_override=snapshot' in api_source
    assert 'include_delivery_identity=True' in api_source
    assert "'/teams/<int:team_id>/board-v2/core'" in api_source
    assert "'/teams/<int:team_id>/board-v2/details'" in api_source
    assert '_build_team_board' not in api_source
    assert '_rotation_support_for_team' not in api_source
    assert 'from api.team_board_v2 import team_board_v2_bp' in app_source
    assert "app.register_blueprint(team_board_v2_bp, url_prefix='/api/bullpen')" in app_source
    assert 'session=db.session' in api_source
    for forbidden in ('.commit(', '.add(', '.delete(', 'requests.', 'mlb_client'):
        assert forbidden not in api_source
        assert forbidden not in service_source
        assert forbidden not in transactions_source


def test_answer_core_selects_one_publication_and_skips_every_optional_owner(
    client, monkeypatch,
):
    selected = _snapshot(1900)
    calls = {'latest': 0, 'board': 0}

    def latest(team_id, **kwargs):
        calls['latest'] += 1
        return selected if calls['latest'] == 1 else _snapshot(1901)

    def board(team_id, *, snapshot_override, include_delivery_identity):
        calls['board'] += 1
        assert team_id == 1
        assert snapshot_override is selected
        assert include_delivery_identity is True
        return _board()

    monkeypatch.setattr(
        team_board_v2_api,
        'latest_team_board_snapshot', latest,
    )
    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', board)
    for name in ('build_team_game_context',):
        monkeypatch.setattr(
            team_board_v2_api, name,
            lambda *_args, _name=name, **_kwargs: pytest.fail(
                f'core called optional owner {_name}'
            ),
        )

    response = client.get('/api/bullpen/teams/1/board-v2/core')
    assert response.status_code == 200
    payload = response.get_json()
    assert calls == {'latest': 1, 'board': 1}
    assert payload['publication_identity']['snapshot_id'] == 1900
    assert payload['freshness']['data_through'] == '2026-08-16'
    assert payload['team_state'] == TEAM_STATE
    assert payload['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert 'performance' not in payload
    assert 'recent_relief_work' not in payload
    assert response.headers['Cache-Control'] == 'public, max-age=0, must-revalidate'
    assert response.headers['X-BaseballOS-Snapshot-ID'] == '1900'
    assert response.headers['ETag']


def test_selected_snapshot_freshness_never_reselects_latest(monkeypatch):
    snapshot = _snapshot(1900)
    snapshot.payload = {
        'freshness': {
            'data_through': '2026-08-16',
            'availability_reference_date': '2026-08-17',
        },
    }
    monkeypatch.setattr(
        public_authority.board_freshness,
        'published_snapshot_freshness_block',
        lambda: pytest.fail('selected Board freshness reselected latest'),
    )
    assert public_authority._trusted_board_freshness(
        snapshot, prefer_snapshot=True,
    ) == snapshot.payload['freshness']


def test_core_is_semantically_equal_to_compatibility_board_for_same_publication():
    snapshot = _snapshot()
    board = _board()
    identity = build_team_board_identity(snapshot, board)
    core = build_team_board_core_payload(board, publication_identity=identity)
    full = build_team_board_v2_payload(board, publication_identity=identity)

    for field in (
        'team', 'represented_date', 'freshness', 'team_state', 'summary',
        'active_bullpen', 'rest_status', 'off_active_count',
        'rotation_impact', 'roster_context', 'operating_state',
    ):
        assert core[field] == full[field]


def test_recent_rotation_games_are_details_only_and_keep_publication_identity():
    snapshot = _snapshot()
    board = _board()
    carrier = {
        'contract': 'team_board_recent_rotation_games_v1',
        'team_id': TEAM['team_id'], 'data_through': '2026-08-16',
        'window_days': 7, 'starts': [],
    }
    board['rotation_support_pressure']['recent_games'] = deepcopy(carrier)
    board['frozen_rotation_impact'] = deepcopy(carrier)
    identity = build_team_board_identity(snapshot, board)
    core = build_team_board_core_payload(board, publication_identity=identity)
    details = build_team_board_details_payload(board, publication_identity=identity)

    assert 'recent_games' not in core['rotation_impact']['read']
    assert 'frozen_recent_games' not in core['rotation_impact']
    assert details['rotation_impact']['frozen_recent_games'] == carrier
    assert details['publication_identity'] == core['publication_identity']


def test_frozen_rotation_games_reject_mismatched_team_or_represented_date():
    snapshot = _snapshot()
    carrier = {
        'contract': 'team_board_recent_rotation_games_v1',
        'team_id': TEAM['team_id'], 'data_through': '2026-08-16',
        'window_days': 7, 'starts': [],
    }
    package = {
        'frozen_rotation_impact': carrier,
        'frozen_rotation_impact_authority': {
            'team_board_package_contract': public_authority.TEAM_BOARD_PACKAGE_CONTRACT,
            'method_version': 'team_board_recent_rotation_games_v1',
            'data_through': '2026-08-16',
        },
    }
    attach = public_authority._frozen_rotation_impact_for_view
    assert attach(snapshot, package, TEAM['team_id']) == carrier
    assert attach(snapshot, package, TEAM['team_id'] + 1) is None
    changed = deepcopy(package)
    changed['frozen_rotation_impact']['data_through'] = '2026-08-15'
    assert attach(snapshot, changed, TEAM['team_id']) is None


def test_core_active_bullpen_count_matches_every_authoritative_visible_arm():
    snapshot = _snapshot()
    board = _board()
    second = deepcopy(ARM)
    second['pitcher_id'] = 8
    second['name'] = 'Second Active Arm'
    hidden = deepcopy(ARM)
    hidden['pitcher_id'] = 9
    hidden['name'] = 'Off Active Arm'
    hidden['visibility'] = {'is_visible_by_default': False}
    board['groups'][1]['pitchers'] = [ARM, second, hidden]
    board['groups'][1]['count'] = 3
    board['total_pitchers'] = 2

    core = build_team_board_core_payload(
        board,
        publication_identity=build_team_board_identity(snapshot, board),
    )

    assert core['active_bullpen']['arm_count'] == 2
    assert [arm['pitcher_id'] for arm in core['active_bullpen']['arms']] == [7, 8]
    assert core['active_bullpen']['arm_count'] == len(core['active_bullpen']['arms'])


def test_team_board_identity_rejects_date_method_and_team_mismatch():
    snapshot = _snapshot()
    board = _board()
    identity = build_team_board_identity(snapshot, board)
    assert normalize_team_board_identity(identity) == identity
    assert require_matching_team_board_identity(identity, snapshot, board) == identity

    for field, value in (
        ('represented_date', '2026-08-15'),
        ('team_board_contract_version', 'team-board-incompatible'),
        ('team_id', 2),
    ):
        mismatched = deepcopy(identity)
        mismatched[field] = value
        with pytest.raises(TeamBoardIdentityMismatch):
            require_matching_team_board_identity(mismatched, snapshot, board)


def test_deferred_identity_resolver_requires_trusted_publication_and_team():
    snapshot = _snapshot()
    snapshot.payload = {'trusted_team_boards': {}}
    identity = build_team_board_identity(snapshot, _board())

    class Query:
        def __init__(self, value):
            self.value = value

        def filter(self, *_args):
            return self

        def one_or_none(self):
            return self.value

    class Session:
        def get_bind(self):
            return SimpleNamespace(dialect=SimpleNamespace(name='sqlite'))

        def __init__(self, value):
            self.value = value

        def query(self, *_args):
            return Query(self.value)

    selected, normalized = resolve_team_board_snapshot(
        identity, team_id=1, session=Session(snapshot),
    )
    assert selected is snapshot
    assert normalized == identity

    with pytest.raises(TeamBoardIdentityMismatch, match='team_board_team_mismatch'):
        resolve_team_board_snapshot(identity, team_id=2, session=Session(snapshot))

    snapshot.published_at = None
    with pytest.raises(TeamBoardIdentityMismatch, match='team_board_publication_untrusted'):
        resolve_team_board_snapshot(identity, team_id=1, session=Session(snapshot))


def test_deferred_endpoint_attaches_only_the_exact_requested_identity(
    client, monkeypatch,
):
    snapshot = _snapshot()
    board = _board()
    board['recent_usage_rest'] = {
        'contract': 'team_board_recent_usage_rest_v1',
        'status': 'complete',
        'reason_code': None,
        'data_through': '2026-08-16',
        'reference_date': '2026-08-17',
        'active_pitchers': [{'pitcher_id': 7}],
        'off_active_historical_contributors': [],
    }
    identity = build_team_board_identity(snapshot, board)
    monkeypatch.setattr(
        team_board_v2_api, 'resolve_team_board_snapshot',
        lambda requested, team_id, session: (snapshot, identity),
    )
    monkeypatch.setattr(
        team_board_v2_api, 'build_published_team_board',
        lambda team_id, snapshot_override, **_kwargs: board,
    )
    monkeypatch.setattr(
        team_board_v2_api, 'require_matching_team_board_identity',
        lambda requested, selected, rendered: identity,
    )
    monkeypatch.setattr(
        team_board_v2_api, '_build_deferred_sections',
        lambda team_id, rendered, selected: {
            'recent_relief_work': _relief_work(),
            'recent_transactions': _recent_transactions(),
            'game_context': _game_context(),
            'performance': _performance(),
            'what_changed': _what_changed(),
            'section_errors': {},
        },
    )
    response = client.get(
        '/api/bullpen/teams/1/board-v2/details',
        query_string=identity,
    )
    assert response.status_code == 200
    payload = response.get_json()
    assert payload['publication_identity'] == identity
    assert payload['recent_usage_rest'] == board['recent_usage_rest']
    assert payload['performance'] == _performance()
    assert payload['what_changed'] == _what_changed()
    assert response.headers['Cache-Control'] == 'public, max-age=0, must-revalidate'
    assert response.headers['X-BaseballOS-Snapshot-ID'] == str(snapshot.id)


def test_deferred_endpoint_fails_closed_on_identity_mismatch(client, monkeypatch):
    monkeypatch.setattr(
        team_board_v2_api, 'resolve_team_board_snapshot',
        lambda *_args, **_kwargs: (_ for _ in ()).throw(
            TeamBoardIdentityMismatch('team_board_identity_mismatch')
        ),
    )
    response = client.get('/api/bullpen/teams/1/board-v2/details')
    assert response.status_code == 409
    assert response.headers['Cache-Control'] == 'no-store'
    assert response.get_json() == {
        'capability': 'team_board_deferred_details',
        'status': 'identity_mismatch',
        'reason_code': 'team_board_identity_mismatch',
        'publication_identity': None,
    }


def test_deferred_builders_are_bound_to_selected_snapshot_date_and_identity(
    monkeypatch,
):
    snapshot = _snapshot(1900)
    board = _board()
    monkeypatch.setattr(
        team_board_v2_api, 'build_team_game_context',
        lambda team_id, reference_date=None: _game_context(),
    )
    monkeypatch.setattr(
        team_board_v2_api, 'build_public_team_relief_work_payload',
        lambda *_args, **_kwargs: (_ for _ in ()).throw(
            AssertionError('new publications must not read mutable TB-10 rows')
        ),
    )

    app = Flask(__name__)
    with app.app_context():
        sections = team_board_v2_api._build_deferred_sections(1, board, snapshot)

    assert sections['recent_relief_work'] == board['frozen_recent_relief_work']
    assert sections['legacy_relief_work'] is None
    assert sections['what_changed'] == board['frozen_what_changed']
    assert sections['performance'] == _performance()


def test_frozen_performance_attaches_only_to_matching_team_date_and_population():
    snapshot = _snapshot()
    read = _performance()
    team_package = {
        'default_pitcher_ids': [7],
        'records': [{'pitcher_id': 7, 'visibility': {'is_visible_by_default': True}}],
        'performance': {
            'contract': 'team_board_performance_v1',
            'team_board_package_contract': public_authority.TEAM_BOARD_PACKAGE_CONTRACT,
            'team_id': 1,
            'data_through': '2026-08-16',
            'population_pitcher_ids': [7],
            'read': read,
        },
    }
    assert public_authority._frozen_performance_for_view(snapshot, team_package, 1) == read
    for key, wrong in (
        ('team_id', 2),
        ('data_through', '2026-08-15'),
        ('population_pitcher_ids', [8]),
    ):
        changed = deepcopy(team_package)
        changed['performance'][key] = wrong
        assert public_authority._frozen_performance_for_view(snapshot, changed, 1) is None
    changed = deepcopy(team_package)
    changed['performance']['read']['through'] = '2026-08-15'
    assert public_authority._frozen_performance_for_view(snapshot, changed, 1) is None
    assert public_authority._frozen_performance_for_view(snapshot, {}, 1) is None


def test_frozen_roster_transactions_attach_only_to_matching_team_date_and_group():
    snapshot = _snapshot()
    carrier = _frozen_roster_transactions()
    package = {
        'default_pitcher_ids': [7],
        'frozen_roster_transactions': carrier,
        'frozen_roster_transactions_authority': {
            'method_version': 'team_board_roster_transactions_v1',
            'team_board_package_contract': public_authority.TEAM_BOARD_PACKAGE_CONTRACT,
            'data_through': '2026-08-16',
        },
    }
    assert public_authority._frozen_roster_transactions_for_view(snapshot, package, 1) == carrier
    for key, wrong in (
        ('team_id', 2), ('data_through', '2026-08-15'),
        ('current_group', {'active_count': 1, 'active_pitcher_ids': [8]}),
        ('events', [{**carrier['events'][0], 'date': '2026-08-17'}]),
    ):
        changed = deepcopy(package)
        changed['frozen_roster_transactions'][key] = wrong
        assert public_authority._frozen_roster_transactions_for_view(snapshot, changed, 1) is None
    changed = deepcopy(package)
    changed['frozen_roster_transactions_authority']['data_through'] = '2026-08-15'
    assert public_authority._frozen_roster_transactions_for_view(snapshot, changed, 1) is None
    assert public_authority._frozen_roster_transactions_for_view(snapshot, {}, 1) is None


def test_details_serves_frozen_roster_transactions_without_mutable_transaction_read(client, monkeypatch):
    monkeypatch.setattr(
        'services.public_recent_transactions.build_public_recent_transactions',
        lambda *_args, **_kwargs: pytest.fail('request-time transaction query'),
    )
    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', lambda _team_id, **_kwargs: _board())
    monkeypatch.setattr(team_board_v2_api, 'build_team_game_context', lambda _team_id, reference_date=None: _game_context())
    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    assert response.get_json()['recent_transactions'] == _frozen_roster_transactions()


def test_deferred_route_reads_frozen_performance_without_mutable_metric_query(client, monkeypatch):
    monkeypatch.setattr(
        'services.performance_intelligence.qualifying_appearances',
        lambda *_args, **_kwargs: pytest.fail('request-time performance query'),
    )
    monkeypatch.setattr(
        team_board_v2_api, 'build_published_team_board',
        lambda _team_id, **_kwargs: _board(),
    )
    monkeypatch.setattr(
        team_board_v2_api, 'build_team_game_context',
        lambda _team_id, reference_date=None: _game_context(),
    )
    response = client.get('/api/bullpen/teams/1/board-v2')
    assert response.status_code == 200
    assert response.get_json()['performance'] == _performance()


def test_frozen_performance_cannot_change_team_state_or_answer_core():
    board = _board()
    identity = build_team_board_identity(_snapshot(), board)
    baseline = build_team_board_core_payload(board, publication_identity=identity)
    changed = deepcopy(board)
    changed['frozen_performance']['metrics'][0]['value'] = '99.99'
    changed['frozen_performance']['metrics'][1]['value'] = '9.99'
    assert build_team_board_core_payload(changed, publication_identity=identity) == baseline


def test_core_and_deferred_envelopes_keep_semantics_separate():
    board = _board()
    carrier = {
        'contract': 'team_board_recent_usage_rest_v1',
        'status': 'complete',
        'reason_code': None,
        'data_through': '2026-08-16',
        'reference_date': '2026-08-17',
        'active_pitchers': [{'pitcher_id': 7}],
        'off_active_historical_contributors': [],
    }
    board['recent_usage_rest'] = carrier
    identity = build_team_board_identity(_snapshot(), board)
    core = build_team_board_core_payload(board, publication_identity=identity)
    details = build_team_board_details_payload(
        board,
        publication_identity=identity,
        recent_relief_work=_relief_work(),
        performance=_performance(),
        what_changed=_what_changed(),
    )

    assert core['publication_identity'] == details['publication_identity']
    assert core['team_state'] == TEAM_STATE
    assert core['active_bullpen']['arms'][0]['pitcher_id'] == 7
    assert 'performance' not in core
    assert 'what_changed' not in core
    assert 'recent_usage_rest' not in core
    assert details['recent_usage_rest'] == carrier
    assert details['section_status']['recent_usage_rest']['status'] == 'available'
    assert details['performance'] == _performance()
    assert details['what_changed'] == _what_changed()


@pytest.mark.parametrize('mutation,current', [
    ('eligible', True), ('season_complete', False), ('old_reference', False),
    ('stale_arm', False), ('unknown_roster', False), ('failed_freshness', False),
    ('old_appearance', False), ('unpublished_appearance', False),
])
def test_public_arm_currentness_at_serving_time(monkeypatch, mutation, current):
    import services.team_board_v2 as service

    monkeypatch.setattr(service, 'product_current_date', lambda: date(2026, 8, 17))
    board = _board()
    board['freshness'].update(is_current=True, availability_reference_date='2026-08-17')
    card = board['groups'][1]['pitchers'][0]
    card['roster_status'].update(is_authoritative=True, is_active_mlb=True)
    if mutation == 'season_complete':
        board['team_state'].update(available=False, outcome='season_complete')
    elif mutation == 'old_reference':
        board['freshness']['availability_reference_date'] = '2026-08-16'
    elif mutation == 'stale_arm':
        card['data_state'] = 'stale'
    elif mutation == 'unknown_roster':
        card['roster_status']['is_authoritative'] = False
    elif mutation == 'old_appearance':
        card['last_workload_appearance']['date'] = '2026-08-01'
    elif mutation == 'unpublished_appearance':
        card['last_workload_appearance']['date'] = '2026-08-17'
    elif mutation == 'failed_freshness':
        board['freshness']['fail_closed'] = True
    original = deepcopy(board)
    arm = build_team_board_v2_payload(board)['active_bullpen']['arms'][0]
    assert arm['arm_context'] == {
        'mode': 'current' if current else 'historical',
        'data_through': '2026-08-16', 'days_rest': 2 if current else None,
    }
    assert arm['public_labels']['read']['key'] == (card['pitcher_labels']['read']['key'] if current else 'limited_read')
    assert arm['last_appearance'] == card['last_appearance']
    assert board == original


def test_core_revalidation_after_product_midnight_with_same_snapshot(client, monkeypatch):
    import services.team_board_v2 as service

    board = _board()
    board['freshness'].update(is_current=True, availability_reference_date='2026-08-17')
    arm = board['groups'][1]['pitchers'][0]
    arm['roster_status'].update(is_authoritative=True, is_active_mlb=True)
    monkeypatch.setattr(team_board_v2_api, 'build_published_team_board', lambda *a, **kw: board)
    monkeypatch.setattr(service, 'product_current_date', lambda: date(2026, 8, 17))
    path = '/api/bullpen/teams/1/board-v2/core'
    current = client.get(path)
    assert current.get_json()['active_bullpen']['arms'][0]['arm_context']['mode'] == 'current'
    headers = {'If-None-Match': current.headers['ETag']}
    assert client.get(path, headers=headers).status_code == 304
    monkeypatch.setattr(service, 'product_current_date', lambda: date(2026, 8, 18))
    aged = client.get(path, headers=headers)
    assert aged.status_code == 200
    assert aged.get_json()['active_bullpen']['arms'][0]['arm_context']['mode'] == 'historical'
    assert aged.get_json()['publication_identity'] == current.get_json()['publication_identity']


def test_postgres_frozen_source_rechecks_selection_and_row_version(fenced_app, monkeypatch):
    from datetime import timedelta
    from models.dashboard_snapshot import DashboardSnapshot
    from models.sync_run import SyncRun
    from services import dashboard_snapshot as dashboards
    from services import team_board_snapshot_read as reader
    from services.team_board_snapshot_team_state import receipt_value
    from utils.db import db

    today = dashboards.product_current_date()
    represented = today.isoformat()
    run = SyncRun()
    db.session.add(run)
    db.session.flush()

    def publish(marker):
        snapshot = DashboardSnapshot(
            snapshot_type=dashboards.SNAPSHOT_TYPE_BULLPEN_DASHBOARD,
            is_published=True, status='ready', sync_run_id=run.id,
            data_through=today, availability_reference_date=today,
            payload_version=dashboards.DASHBOARD_PAYLOAD_VERSION,
            payload={
                'freshness': {
                    'data_through': represented, 'availability_reference_date': represented,
                    'slate_coverage': {
                        'slate_date': represented, 'validations_passed': True,
                        'complete_enough_to_publish': True,
                    },
                },
                'unused': 'x' * 8000,
                'trusted_team_boards': {
                    'contract': public_authority.TEAM_BOARD_PACKAGE_CONTRACT,
                    'data_through': represented,
                    'by_team_id': {'111': {'marker': marker}, '133': {'marker': 'other'}},
                    'frozen_team_state_by_team_id': {'111': {'malformed': True}},
                },
            },
        )
        db.session.add(snapshot)
        db.session.commit()
        return snapshot

    original = publish('first')
    selected = reader.latest_team_board_snapshot(111)
    assert selected.id == original.id
    assert selected.payload['trusted_team_boards']['by_team_id'] == {'111': {'marker': 'first'}}
    assert receipt_value(selected, 111) == receipt_value(original, 111)
    source = fenced_app.extensions[reader._CACHE_KEY]
    selected.payload['trusted_team_boards']['by_team_id']['111'].clear()
    again = reader.exact_team_board_snapshot(original.id, 111, db.session)
    assert again.payload['trusted_team_boards']['by_team_id']['111']['marker'] == 'first'
    other = reader.latest_team_board_snapshot(133)
    assert other.payload['trusted_team_boards']['by_team_id'] == {'133': {'marker': 'other'}}
    assert receipt_value(other, 133) == receipt_value(original, 133)
    assert fenced_app.extensions[reader._CACHE_KEY] is source

    monkeypatch.setattr(dashboards, 'product_current_date', lambda: today + timedelta(days=40))
    assert reader.latest_team_board_snapshot(111) is None
    monkeypatch.setattr(dashboards, 'product_current_date', lambda: today)
    original.is_published = False
    db.session.commit()
    assert reader.latest_team_board_snapshot(111) is None
    archived = reader.exact_team_board_snapshot(original.id, 111, db.session)
    assert archived.is_published is False
    assert fenced_app.extensions[reader._CACHE_KEY].row_version != source.row_version

    monkeypatch.setattr(reader, '_MAX_BYTES', 2000)
    newer = publish('second')
    assert reader.latest_team_board_snapshot(111).id == newer.id
    compact = fenced_app.extensions[reader._CACHE_KEY]
    assert compact.team_key == '111'
    assert reader.latest_team_board_snapshot(111).payload['trusted_team_boards']['by_team_id']['111']['marker'] == 'second'
    assert fenced_app.extensions[reader._CACHE_KEY] is compact
    assert reader.latest_team_board_snapshot(133).payload['trusted_team_boards']['by_team_id']['133']['marker'] == 'other'
    historical = reader.exact_team_board_snapshot(original.id, 111, db.session)
    assert historical.payload['trusted_team_boards']['by_team_id']['111']['marker'] == 'first'

    # A legacy package may have a receipt on a different team. The authority
    # checks across clubs before allowing artifact fallback for the target.
    legacy = deepcopy(original.payload)
    package = legacy['trusted_team_boards']
    del package['frozen_team_state_by_team_id']
    package['by_team_id']['133']['frozen_team_state'] = {'malformed': True}
    original.payload = legacy
    db.session.commit()
    historical = reader.exact_team_board_snapshot(original.id, 111, db.session)
    assert historical.payload == legacy
    assert receipt_value(historical, 111) == receipt_value(original, 111)


def test_no_current_publication_distinguishes_known_clubs_from_unknown_ids(client, monkeypatch):
    from services.mlb_club_directory import MLB_TEAM_IDS

    monkeypatch.setattr(team_board_v2_api, 'latest_team_board_snapshot', lambda team_id, **kwargs: None)
    for team_id in MLB_TEAM_IDS:
        response = client.get(f'/api/bullpen/teams/{team_id}/board-v2/core')
        assert response.status_code == 503
        assert response.get_json() == {
            'capability': 'team_board_answer_core',
            'status': 'snapshot_unavailable',
            'reason_code': 'trusted_team_board_unavailable',
            'publication_identity': None,
        }
        assert 'no-store' in response.headers['Cache-Control']
    unknown = client.get('/api/bullpen/teams/9999/board-v2/core')
    assert unknown.status_code == 404
    assert unknown.get_json() == {'error': 'team_not_found'}


@pytest.mark.parametrize('case', ['expired', 'read_error', 'connection', 'missing',
                                  'lookup_failure', 'wrong_date', 'missing_sync', 'evaluation_error',
                                  'wrong_frozen_identity', 'missing_publication_time'])
def test_core_public_expiry_requires_a_successful_consistent_selector(case, monkeypatch):
    from datetime import datetime, timedelta
    from services.team_board_snapshot_team_state import CONTRACT as receipt_contract
    from services.team_state_vnext_production_proof import EXPECTED_METHOD_VERSION
    from sqlalchemy.exc import OperationalError, SQLAlchemyError
    from services import dashboard_snapshot as dashboards, team_board_snapshot_read as reader
    from services.public_serving_authority import TEAM_BOARD_PACKAGE_CONTRACT
    from utils.db import db

    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite://'
    app.register_blueprint(team_board_v2_api.team_board_v2_bp, url_prefix='/api/bullpen')
    db.init_app(app)
    with app.app_context():
        through = dashboards.product_current_date() - timedelta(days=40)
        day = through.isoformat()
        snapshot = SimpleNamespace(id=7, sync_run_id=8, status='ready', is_published=True,
            published_at=datetime.combine(through, datetime.min.time()),
            snapshot_generated_at=datetime.combine(through, datetime.min.time()),
            snapshot_type=dashboards.SNAPSHOT_TYPE_BULLPEN_DASHBOARD,
            payload_version=dashboards.DASHBOARD_PAYLOAD_VERSION, data_through=through,
            availability_reference_date=through, payload={
                'freshness': {'data_through': day, 'availability_reference_date': day,
                              'slate_coverage': {'slate_date': day, 'validations_passed': True,
                                                 'complete_enough_to_publish': True}},
                'trusted_team_boards': {'contract': TEAM_BOARD_PACKAGE_CONTRACT, 'data_through': day,
                                        'by_team_id': {'109': {'team': {'team_id': 109}}},
                                        'frozen_team_state_by_team_id': {'109': dict(contract=receipt_contract,
                                            team_id=109, dashboard_snapshot_id=7, represented_date=day,
                                            method_version=EXPECTED_METHOD_VERSION,
                                            value=dict(available=False,outcome='season_complete',data_through=day))}},
            })
        def read(*args):
            if case == 'read_error':
                raise SQLAlchemyError('private exception')
            if case == 'connection':
                raise OperationalError('private exception', None, None)
            return None if case == 'missing' else snapshot

        def fail(*args):
            raise RuntimeError('private exception')

        monkeypatch.setattr(db.session, 'get_bind', lambda: SimpleNamespace(dialect=SimpleNamespace(name='postgresql')))
        monkeypatch.setattr(reader, '_read', read)
        if case == 'lookup_failure':
            monkeypatch.setattr(dashboards, '_latest_dashboard_snapshot_query', fail)
        if case == 'evaluation_error':
            monkeypatch.setattr(dashboards, 'snapshot_unavailable_reason', fail)
        if case == 'wrong_date':
            snapshot.payload['freshness']['availability_reference_date'] = None
        if case == 'missing_sync':
            snapshot.sync_run_id = None
        if case == 'missing_publication_time':
            snapshot.published_at = None
        if case == 'wrong_frozen_identity':
            snapshot.payload['trusted_team_boards']['frozen_team_state_by_team_id']['109']['dashboard_snapshot_id'] = 6
        response = app.test_client().get('/api/bullpen/teams/109/board-v2/core')
        body = response.get_json(silent=True) or {}
        assert b'private exception' not in response.data
        if case == 'expired':
            assert response.status_code == 503
            assert response.headers['Cache-Control'] == 'no-store'
            assert body['publication_identity'] is None
            assert body['reason_code'] == 'trusted_team_board_unavailable'
            assert body['freshness_refusal'] == dict(reason='dashboard_snapshot_freshness_fail_closed',
                team_id=109, snapshot_id=7, sync_run_id=8, data_through=day, availability_reference_date=day,
                stale_after_days=14, unavailable_after_days=30)
        else:
            assert response.status_code in (503, 500)
            assert 'freshness_refusal' not in body
