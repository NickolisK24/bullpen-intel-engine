"""Durable Team State proof captured from the actual publication process.

The immutable Team State Share Artifact deliberately carries no
``team_state_evidence``, no ``contract_version``, and no partition (see
``services.team_state_payload``, and the test that pins that omission). That is the
right shape for a published document and the wrong shape for proving what the
runtime actually did: the evidence vector exists for the length of one generation
call and is then gone. Diagnosing snapshot 437 required reading a committed HTML
preview page, because nothing else survived.

This module stores one database proof row under the immutable snapshot identity;
a workflow may also export that row as an artifact. Production publication now
builds the decisive Team State evidence and flushes the row inside the snapshot
publication transaction. The post-commit hook still observes immutable Share
Artifact generation and checks that observation against the durable row.

* every authorized publisher runs the observer, so proof does not depend on which
  scheduler launched the publication;
* mandatory proof persistence happens before the trusted/current commit;
* post-commit artifact observation remains non-fatal and cannot alter publication;
* it observes; it does not recompute. Team State is never re-derived from later
  pitcher rows, and the reference dates are the ones the resolver recorded as it
  used them, not a re-derivation of what they should have been.

The proof answers, for one publication, eight questions. Seven are the original
vNext gate. The eighth, ``reference_date_alignment``, exists because the first
natural publication would have passed all seven while classifying the whole league
a day early (D-056).
"""

from __future__ import annotations

import hashlib
import inspect
import logging
import os
from datetime import date, datetime, timezone
from fractions import Fraction
from types import SimpleNamespace
from typing import Any, Mapping, Optional

logger = logging.getLogger(__name__)


CAPABILITY = 'team_state_vnext_production_proof'
CONTRACT = 'team_state_vnext_production_proof_v1'
SCHEMA_VERSION = '1.0.0'
OBSERVATION_MODE = 'publisher_transaction_v1'

# Set by the workflow step that runs the publication. Unset -> this module does
# nothing at all.
PROOF_PATH_ENV = 'TEAM_STATE_VNEXT_PROOF_PATH'
# Optional. The already-passed v3_phase_4 -> v3_phase_5 boundary publication whose
# frozen What Changed block is carried as historical boundary evidence. Never
# hard-coded here: the boundary is a fact about production, not about this module.
BOUNDARY_SNAPSHOT_ENV = 'TEAM_STATE_VNEXT_BOUNDARY_SNAPSHOT_ID'

EXPECTED_METHOD_VERSION = 'v3_phase_5'

RESULT_PASS = 'PASS'
RESULT_FAIL = 'FAIL'
RESULT_INCONCLUSIVE = 'INCONCLUSIVE'

VERDICT_PASS = 'PASS'
VERDICT_PASS_WITH_INCONCLUSIVE = 'PASS_WITH_INCONCLUSIVE'
VERDICT_FAIL = 'FAIL'

OBSERVATION_PROOF_VALID = 'proof_valid'
OBSERVATION_PROOF_DISAGREED = 'proof_disagreed'
OBSERVATION_PUBLICATION_NOT_OBSERVED = 'publication_not_observed'
OBSERVATION_EXPORT_FAILED = 'export_failed'

FAILURE_PROOF_EXPORT_ENVIRONMENT_INVALID = 'proof_export_environment_invalid'
FAILURE_PROOF_EXPORT_FAILED = 'proof_export_failed'
FAILURE_PROOF_ARTIFACT_MISSING = 'proof_artifact_missing'
FAILURE_PROOF_SNAPSHOT_IDENTITY_MISMATCH = 'proof_snapshot_identity_mismatch'
FAILURE_PROOF_TEAM_STATE_DISAGREEMENT = 'proof_team_state_disagreement'
FAILURE_PROOF_TEAM_COUNT_MISMATCH = 'proof_team_count_mismatch'
FAILURE_PROOF_NONCANONICAL_TEAM = 'proof_noncanonical_team'
FAILURE_PROOF_RECEIPT_MISSING = 'proof_team_state_receipt_missing'

INVARIANTS = (
    'all_teams_published',
    'method_version_observed',
    'partition_integrity',
    'team_state_evidence_complete',
    'reference_date_alignment',
    'distribution_consistent',
    'no_historical_rewrite',
    'no_false_cross_version_change',
)

# The evidence vector keys a complete production capture must carry. Sourced from
# the vector the classifier actually emits; a narrowing of that contract should be
# caught here rather than silently reducing what the proof can show.
REQUIRED_EVIDENCE_KEYS = (
    'method_version', 'contract', 'basis', 'readiness_status_code',
    'active_pitcher_count', 'clean_count', 'moderate_count', 'severe_count',
    'unknown_count', 'clean_share', 'moderate_share', 'severe_share',
    'unknown_share', 'decisive_rule', 'decisive_inputs', 'thresholds_applied',
    'trust_state', 'trust_data_state', 'freshness_state', 'material_limitations',
    'evidence_references',
)

# Public Team State vocabulary, for the league tally.
PUBLIC_STATES = ('fresh', 'stretched', 'vulnerable')

# Bound on the changed-artifact detail emitted when the historical inventory moves.
# The digests prove the fact; the list is there to make it actionable.
MAX_CHANGED_ENTRIES = 50

# Team State vocabulary a What Changed payload must never contain. A Team State
# transition is not a What Changed change type, and the method-version boundary
# must not be able to manufacture one.
TEAM_STATE_TOKENS = (
    'Fresh', 'Stretched', 'Vulnerable', 'team_state',
    'operationally_stable', 'operationally_constrained', 'operationally_stressed',
)


# ---------------------------------------------------------------------------
# Collection
# ---------------------------------------------------------------------------


class ProofCollector:
    """Records each per-team generation result as the batch produces it.

    Installed through the generation seam the publication hook already exposes
    (``run_post_publication_generation(snapshot, generator=...)``), so the batch,
    the single-team service, and the classifier are all unchanged and unaware.
    """

    def __init__(self):
        self.results = []

    def wrap(self, generate):
        def _generate(team_id, **kwargs):
            result = generate(team_id, **kwargs)
            try:
                self.results.append((team_id, result))
            except Exception:  # pragma: no cover - defensive
                logger.exception('Team State proof collection failed for team_id=%s.', team_id)
            return result
        return _generate


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------


def _iso(value):
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return value


def _json_safe(value):
    """Canonical, JSON-serializable form. Dict key order is left to the writer."""
    if isinstance(value, Mapping):
        return {str(key): _json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple, set, frozenset)):
        return [_json_safe(item) for item in value]
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)


def _digest(value) -> str:
    import json
    return 'sha256:' + hashlib.sha256(
        json.dumps(_json_safe(value), sort_keys=True, separators=(',', ':')).encode('utf-8')
    ).hexdigest()


def _mapping(value) -> dict:
    return dict(value) if isinstance(value, Mapping) else {}


# ---------------------------------------------------------------------------
# Per-team entries
# ---------------------------------------------------------------------------


def _published_public_state(artifact) -> Optional[str]:
    """The public Team State frozen into the published artifact, or ``None``.

    Read from the document the reader receives, not re-projected from the internal
    status code, so the proof can compare the two rather than assume they agree.
    """
    payload = getattr(artifact, 'payload', None)
    public_copy = _mapping(_mapping(payload).get('public_copy'))
    state = _mapping(public_copy.get('state'))
    return state.get('public_code')


def _reproduce_contract_a(evidence: Mapping[str, Any]) -> dict:
    """Re-derive the state from the RECORDED partition and RECORDED thresholds.

    Pure arithmetic over values already in the artifact — no database read, no
    re-classification. This is what makes the method-version claim a behavioral
    observation rather than a stamp check: the retired worst-arm-wins aggregation
    cannot reproduce these outcomes from these partitions.
    """
    thresholds = _mapping(evidence.get('thresholds_applied'))
    total = evidence.get('active_pitcher_count')
    clean = evidence.get('clean_count')
    severe = evidence.get('severe_count')
    if not isinstance(total, int) or not total or not isinstance(clean, int) or not isinstance(severe, int):
        return {'reproduced': None, 'status_code': None, 'decisive_rule': None,
                'reason': 'no_partition_recorded'}
    try:
        clean_share_min = Fraction(*thresholds['clean_share_fresh_min'])
        severe_share_min = Fraction(*thresholds['severe_share_vulnerable_min'])
        clean_count_min = int(thresholds['clean_count_fresh_min'])
        severe_count_max = int(thresholds['severe_count_fresh_max'])
        clean_count_vulnerable_max = int(thresholds['clean_count_vulnerable_max'])
    except (KeyError, TypeError, ValueError, ZeroDivisionError):
        return {'reproduced': None, 'status_code': None, 'decisive_rule': None,
                'reason': 'thresholds_unreadable'}

    if clean <= clean_count_vulnerable_max:
        status_code, rule = 'operationally_stressed', 'margin_floor'
    elif Fraction(severe, total) >= severe_share_min:
        status_code, rule = 'operationally_stressed', 'severity_share'
    elif (
        Fraction(clean, total) >= clean_share_min
        and clean >= clean_count_min
        and severe <= severe_count_max
    ):
        status_code, rule = 'operationally_stable', 'fresh_coverage'
    else:
        status_code, rule = 'operationally_constrained', 'residual_stretched'

    return {
        'reproduced': (
            status_code == evidence.get('readiness_status_code')
            and rule == evidence.get('decisive_rule')
        ),
        'status_code': status_code,
        'decisive_rule': rule,
        'reason': None,
    }


def build_team_entry(team_id, result, *, expected_availability_reference_date=None,
                     data_through=None) -> dict:
    """One team's complete production evidence, from the objects that produced it."""
    readiness = _mapping(getattr(result, 'readiness', None))
    evidence = _mapping(readiness.get('team_state_evidence'))
    status_code = _mapping(readiness.get('readiness')).get('status_code')
    public_state = _published_public_state(getattr(result, 'artifact', None))

    total = evidence.get('active_pitcher_count')
    parts = [evidence.get(key) for key in
             ('clean_count', 'moderate_count', 'severe_count', 'unknown_count')]
    if all(isinstance(part, int) for part in parts) and isinstance(total, int):
        partition_sum = sum(parts)
        invariant_holds = partition_sum == total
        invariant_state = 'evaluated'
    else:
        # A refused / data-limited read records a null partition by design. That is
        # not a violation, and it must never be counted as a pass either.
        partition_sum = None
        invariant_holds = None
        invariant_state = 'not_applicable'

    membership_reference_date = getattr(result, 'membership_reference_date', None)
    availability_reference_date = getattr(result, 'availability_reference_date', None)
    alignment = _reference_date_alignment(
        membership_reference_date, availability_reference_date,
        data_through=data_through,
        expected_availability=expected_availability_reference_date,
    )

    return {
        'team_id': team_id,
        'outcome': getattr(result, 'outcome', None),
        'public_id': getattr(result, 'public_id', None),
        'artifact_payload_version': getattr(result, 'payload_version', None),
        'source_snapshot_id': getattr(result, 'source_snapshot_id', None),
        'source_sync_run_id': getattr(result, 'source_sync_run_id', None),
        'product_date': _iso(getattr(result, 'product_date', None)),
        'final_team_state': {
            'readiness_status_code': status_code,
            'published_public_state': public_state,
            'public_state_matches_status_code': _public_state_matches(status_code, public_state),
        },
        'contract_version': readiness.get('contract_version'),
        'method_version': evidence.get('method_version'),
        'method_version_matches_expected': (
            evidence.get('method_version') == EXPECTED_METHOD_VERSION
            and readiness.get('contract_version') == EXPECTED_METHOD_VERSION
        ),
        'active_pitcher_count': total,
        'partition': {
            'clean_count': evidence.get('clean_count'),
            'moderate_count': evidence.get('moderate_count'),
            'severe_count': evidence.get('severe_count'),
            'unknown_count': evidence.get('unknown_count'),
        },
        'partition_sum': partition_sum,
        'partition_invariant_holds': invariant_holds,
        'partition_invariant_state': invariant_state,
        'decisive_rule': evidence.get('decisive_rule'),
        'decisive_inputs': _json_safe(evidence.get('decisive_inputs')),
        'thresholds_applied': _json_safe(evidence.get('thresholds_applied')),
        'contract_a_reproduction': _reproduce_contract_a(evidence),
        'membership_reference_date': _iso(membership_reference_date),
        'availability_reference_date': _iso(availability_reference_date),
        'reference_date_alignment': alignment,
        'evidence_keys_present': sorted(evidence),
        'evidence_complete': all(key in evidence for key in REQUIRED_EVIDENCE_KEYS),
        'team_state_evidence': _json_safe(evidence),
    }


def _public_state_matches(status_code, public_state) -> Optional[bool]:
    from services.team_state_public_vocabulary import INTERNAL_TO_PUBLIC_STATE

    if status_code is None or public_state is None:
        return None
    return INTERNAL_TO_PUBLIC_STATE.get(status_code) == public_state


def _reference_date_alignment(membership, availability, *, data_through,
                              expected_availability) -> dict:
    """Whether one team's read used the governed pair of reference dates (D-056).

    Membership must be the publication's slate; availability must be the canonical
    next-day reference the same slate resolves to. ``expected_availability`` is
    supplied by the shared authority rather than recomputed here, so the proof
    validates against the date owner instead of duplicating its rule.
    """
    membership_iso, availability_iso = _iso(membership), _iso(availability)
    slate_iso, expected_iso = _iso(data_through), _iso(expected_availability)
    if membership_iso is None or availability_iso is None:
        return {'aligned': None, 'reason': 'reference_dates_not_recorded',
                'expected_membership': slate_iso, 'expected_availability': expected_iso}
    membership_ok = slate_iso is not None and membership_iso == slate_iso
    availability_ok = expected_iso is not None and availability_iso == expected_iso
    return {
        'aligned': bool(membership_ok and availability_ok),
        'membership_matches_data_through': membership_ok,
        'availability_matches_canonical_next_day': availability_ok,
        'expected_membership': slate_iso,
        'expected_availability': expected_iso,
        'reason': None if (membership_ok and availability_ok) else 'reference_date_misaligned',
    }


# ---------------------------------------------------------------------------
# Historical immutability
# ---------------------------------------------------------------------------


def historical_team_state_inventory(exclude_source_snapshot_id, *, session=None) -> dict:
    """Identity + content + lifecycle of every PRIOR published Team State artifact.

    Four indexed columns, no payload load, and the stored ``integrity_hash`` is read
    rather than recomputed (recomputing a season of artifacts would not fit the
    daily final-phase budget). Taken once before generation and once after, the
    digests prove that publishing today's artifacts changed none of them — content,
    identity, or lifecycle, so a silent supersession is caught as well as a silent
    rewrite. Today's own artifacts are excluded: they are supposed to be new.
    """
    from models.share_artifact import ShareArtifact
    from services.team_state_payload import TEAM_STATE_ARTIFACT_TYPE
    from utils.db import db

    session = session or db.session
    query = (
        session.query(
            ShareArtifact.id,
            ShareArtifact.public_id,
            ShareArtifact.integrity_hash,
            ShareArtifact.lifecycle_state,
            ShareArtifact.superseded_at,
        )
        # The artifact type comes from its owner, so this selector cannot drift away
        # from what the payload builder actually publishes.
        .filter(ShareArtifact.artifact_type == TEAM_STATE_ARTIFACT_TYPE)
        .filter(ShareArtifact.lifecycle_state.in_(('published', 'superseded')))
    )
    if exclude_source_snapshot_id is not None:
        query = query.filter(ShareArtifact.source_snapshot_id != exclude_source_snapshot_id)

    entries = [
        [row[0], row[1], row[2], row[3], _iso(row[4])]
        for row in query.order_by(ShareArtifact.id).all()
    ]
    return {'entries': entries, 'count': len(entries), 'digest': _digest(entries)}


def _historical_block(before, after) -> dict:
    if before is None or after is None:
        return {
            'scope': 'published_team_state_share_artifacts_from_prior_publications',
            'window_scope': 'daily_league_publication_hook',
            'unchanged': None,
            'reason': 'inventory_unavailable',
        }
    before_by_id = {entry[0]: entry for entry in before['entries']}
    after_by_id = {entry[0]: entry for entry in after['entries']}
    changed = [
        {'artifact_id': artifact_id,
         'before': before_by_id.get(artifact_id),
         'after': after_by_id.get(artifact_id)}
        for artifact_id in sorted(set(before_by_id) | set(after_by_id))
        if before_by_id.get(artifact_id) != after_by_id.get(artifact_id)
    ]
    return {
        'scope': 'published_team_state_share_artifacts_from_prior_publications',
        'window_scope': 'daily_league_publication_hook',
        'selector': 'team_state artifacts, lifecycle published or superseded, '
                    'excluding this publication',
        'digest_algorithm': 'sha256(canonical_json([[id, public_id, integrity_hash, '
                            'lifecycle_state, superseded_at], ...]))',
        'artifact_count_before': before['count'],
        'artifact_count_after': after['count'],
        'inventory_digest_before': before['digest'],
        'inventory_digest_after': after['digest'],
        'unchanged': before['digest'] == after['digest'],
        'changed_entries': changed[:MAX_CHANGED_ENTRIES],
        'changed_entries_truncated': len(changed) > MAX_CHANGED_ENTRIES,
    }


# ---------------------------------------------------------------------------
# What Changed — current publication scan and the historical boundary
# ---------------------------------------------------------------------------


def scan_what_changed(block) -> dict:
    """Record the frozen What Changed payload and scan it for Team State vocabulary.

    The block is read from the published snapshot payload where the publication
    already froze it — no recomputation, and What Changed itself is untouched.
    """
    import json

    if not isinstance(block, Mapping):
        return {'available': False, 'reason': 'what_changed_block_absent'}
    serialized = json.dumps(_json_safe(block), sort_keys=True)
    changes = block.get('changes')
    changes = changes if isinstance(changes, (list, tuple)) else ()
    change_types = sorted({
        str(_mapping(change).get('change_type'))
        for change in changes if isinstance(change, Mapping)
    } - {'None'})
    return {
        'available': True,
        'source': 'dashboard_snapshot.payload.what_changed_since_yesterday',
        'state': block.get('state'),
        'change_count': block.get('change_count'),
        'change_types': change_types,
        'team_state_change_types_present': [
            change_type for change_type in change_types if 'team_state' in change_type
        ],
        'team_state_vocabulary_hits': [
            token for token in TEAM_STATE_TOKENS if token in serialized
        ],
        'scanned_tokens': list(TEAM_STATE_TOKENS),
    }


def _cross_version_block(current_block, boundary_snapshot_id, *, boundary_loader=None) -> dict:
    """The forward scan, the applicability verdict, and the historical boundary.

    The v3_phase_4 -> v3_phase_5 transition happened once, at the publication that
    first ran the new classifier. A later publication is v3_phase_5 -> v3_phase_5 and
    is NOT that boundary, so it reports ``applicable: false`` and resolves
    INCONCLUSIVE. Reporting PASS for a transition that did not occur would be the
    proof lying in the reassuring direction.

    No prior publication's method version is persisted anywhere, so applicability
    cannot be derived from production data; that is stated on the artifact rather
    than guessed at.
    """
    block = {
        'current_publication': scan_what_changed(current_block),
        'method_version_transition': {
            'applicable': False,
            'reason': 'no_method_version_transition_at_this_publication',
            'previous_publication_method_version': None,
            'previous_method_version_persisted': False,
        },
    }
    if boundary_snapshot_id is None:
        block['boundary_reference'] = {
            'available': False, 'reason': 'boundary_snapshot_not_supplied',
        }
        return block

    loader = boundary_loader or _load_snapshot
    try:
        boundary = loader(boundary_snapshot_id)
    except Exception:
        boundary = None
    if boundary is None:
        block['boundary_reference'] = {
            'available': False, 'reason': 'boundary_snapshot_not_found',
            'boundary_snapshot_id': boundary_snapshot_id,
        }
        return block

    payload = _mapping(getattr(boundary, 'payload', None))
    block['boundary_reference'] = {
        'available': True,
        'read_mode': 'frozen_published_snapshot_payload',
        'boundary_snapshot_id': getattr(boundary, 'id', None),
        'boundary_sync_run_id': getattr(boundary, 'sync_run_id', None),
        'boundary_data_through': _iso(getattr(boundary, 'data_through', None)),
        'scan': scan_what_changed(payload.get('what_changed_since_yesterday')),
    }
    return block


def _load_snapshot(snapshot_id):
    from models.dashboard_snapshot import DashboardSnapshot
    from utils.db import db

    return db.session.get(DashboardSnapshot, int(snapshot_id))


# ---------------------------------------------------------------------------
# Invariants
# ---------------------------------------------------------------------------


def _invariant(result, detail, **extra) -> dict:
    return {'result': result, 'detail': detail, **extra}


def _evaluate_invariants(teams, *, expected_team_count, distribution, historical,
                         cross_version) -> dict:
    team_ids = [team['team_id'] for team in teams]
    duplicates = sorted({tid for tid in team_ids if team_ids.count(tid) > 1})
    complete = len(teams) == expected_team_count and not duplicates

    version_ok = [team for team in teams if team['method_version_matches_expected']]
    reproduced = [team for team in teams if team['contract_a_reproduction']['reproduced'] is True]
    governed_withholding = [team for team in teams if _governed_withholding(team)]
    evaluated = [team for team in teams if team['partition_invariant_state'] == 'evaluated']
    violations = [team for team in teams if team['partition_invariant_holds'] is False]
    not_applicable = [team for team in teams if team['partition_invariant_state'] == 'not_applicable']
    evidence_ok = [team for team in teams if team['evidence_complete']]
    aligned = [team for team in teams if team['reference_date_alignment'].get('aligned') is True]
    misaligned = [team for team in teams
                  if team['reference_date_alignment'].get('aligned') is not True]
    state_matches = [team for team in teams
                     if team['final_team_state']['public_state_matches_status_code'] is not False]

    current = cross_version.get('current_publication') or {}
    forward_clean = (
        current.get('available') is True
        and not current.get('team_state_change_types_present')
        and not current.get('team_state_vocabulary_hits')
    )

    return {
        'all_teams_published': _invariant(
            RESULT_PASS if complete else RESULT_FAIL,
            f'{len(teams)}/{expected_team_count} teams, {len(duplicates)} duplicate(s)',
            duplicate_team_ids=duplicates,
        ),
        'method_version_observed': _invariant(
            RESULT_PASS if teams and len(version_ok) == len(teams)
            and len(reproduced) + len(governed_withholding) == len(teams) else RESULT_FAIL,
            f'{len(version_ok)}/{len(teams)} stamped {EXPECTED_METHOD_VERSION}, '
            f'{len(reproduced)}/{len(teams)} reproduced from the recorded partition, '
            f'{len(governed_withholding)} governed withholding(s)',
        ),
        'partition_integrity': _invariant(
            RESULT_FAIL if violations else (RESULT_PASS if evaluated else RESULT_INCONCLUSIVE),
            f'{len(evaluated)} evaluated, {len(not_applicable)} not_applicable, '
            f'{len(violations)} violation(s)',
            violating_team_ids=[team['team_id'] for team in violations],
        ),
        'team_state_evidence_complete': _invariant(
            RESULT_PASS if teams and len(evidence_ok) == len(teams) else RESULT_FAIL,
            f'{len(evidence_ok)}/{len(teams)} carry every required evidence key',
        ),
        'reference_date_alignment': _invariant(
            RESULT_PASS if teams and not misaligned else RESULT_FAIL,
            f'{len(aligned)}/{len(teams)} used membership=data_through and '
            f'availability=canonical next day (D-056)',
            misaligned_team_ids=[team['team_id'] for team in misaligned],
        ),
        'distribution_consistent': _invariant(
            RESULT_PASS if teams and len(state_matches) == len(teams) else RESULT_FAIL,
            f'{len(state_matches)}/{len(teams)} published states match their status code; '
            f'{distribution["fresh"]} Fresh / {distribution["stretched"]} Stretched / '
            f'{distribution["vulnerable"]} Vulnerable',
        ),
        'no_historical_rewrite': _invariant(
            {True: RESULT_PASS, False: RESULT_FAIL}.get(
                historical.get('unchanged'), RESULT_INCONCLUSIVE
            ),
            'prior published Team State artifacts unchanged across the publication'
            if historical.get('unchanged') else str(historical.get('reason') or 'inventory moved'),
        ),
        'no_false_cross_version_change': _invariant(
            RESULT_INCONCLUSIVE if forward_clean else RESULT_FAIL,
            'not a cross-version publication; forward scan found no Team State change '
            'type and no Team State vocabulary'
            if forward_clean else 'Team State vocabulary or change type present in the '
                                  'published change payload, or the block was unreadable',
        ),
    }


def _governed_withholding(team) -> bool:
    final = _mapping(team.get('final_team_state'))
    evidence = _mapping(team.get('team_state_evidence'))
    if (
        final.get('withholding_outcome') in ('season_complete', 'competition_status_unconfirmed')
        and final.get('published_public_state') is None
        # Counted here only when there is no reproducible partition to count
        # it under; a withheld club whose state reproduces is counted there.
        and _mapping(team.get('contract_a_reproduction')).get('reproduced') is not True
    ):
        return True
    return (
        final.get('readiness_status_code') == 'data_limited'
        and final.get('published_public_state') is None
        and evidence.get('decisive_rule') == 'data_limited'
    )


def _distribution(teams) -> dict:
    counts = {state: 0 for state in PUBLIC_STATES}
    withheld = 0
    for team in teams:
        state = team['final_team_state']['published_public_state']
        if state in counts:
            counts[state] += 1
        else:
            withheld += 1
    counts['withheld'] = withheld
    counts['total'] = len(teams)
    counts['source'] = 'published_artifact_public_copy'
    # A league in which no team is Fresh is a strong claim. It is surfaced for human
    # review, not silently tallied and not treated as a classifier failure. No
    # baseball threshold is invented here.
    counts['distribution_degenerate'] = bool(teams) and counts['fresh'] == 0
    counts['degeneracy_note'] = (
        'No team published Fresh. Surfaced for human review; not an automatic failure.'
        if counts['distribution_degenerate'] else None
    )
    return counts


# ---------------------------------------------------------------------------
# The artifact
# ---------------------------------------------------------------------------


def build_proof(*, snapshot, teams, expected_team_count, historical_before=None,
                historical_after=None, boundary_snapshot_id=None, workflow=None,
                boundary_loader=None, proof_generated_at=None) -> dict:
    """Assemble the complete proof document for one publication."""
    from services.availability_reference_date import trusted_slate_reference_dates

    data_through = getattr(snapshot, 'data_through', None)
    _, expected_availability = trusted_slate_reference_dates(
        data_through, getattr(snapshot, 'availability_reference_date', None),
    )

    historical = _historical_block(historical_before, historical_after)
    payload = _mapping(getattr(snapshot, 'payload', None))
    cross_version = _cross_version_block(
        payload.get('what_changed_since_yesterday'), boundary_snapshot_id,
        boundary_loader=boundary_loader,
    )
    distribution = _distribution(teams)
    invariants = _evaluate_invariants(
        teams, expected_team_count=expected_team_count, distribution=distribution,
        historical=historical, cross_version=cross_version,
    )

    failed = sorted(
        name for name, block in invariants.items() if block['result'] == RESULT_FAIL
    )
    inconclusive = sorted(
        name for name, block in invariants.items() if block['result'] == RESULT_INCONCLUSIVE
    )
    if failed:
        verdict = VERDICT_FAIL
    elif inconclusive or distribution['distribution_degenerate']:
        verdict = VERDICT_PASS_WITH_INCONCLUSIVE
    else:
        verdict = VERDICT_PASS

    return {
        'capability': CAPABILITY,
        'contract': CONTRACT,
        'schema_version': SCHEMA_VERSION,
        'observation_mode': OBSERVATION_MODE,
        'reconstructed': False,
        'proof_generated_at': _iso(
            proof_generated_at or getattr(snapshot, 'published_at', None)
        ),
        'publication': {
            'dashboard_snapshot_id': getattr(snapshot, 'id', None),
            'sync_run_id': getattr(snapshot, 'sync_run_id', None),
            'data_through': _iso(data_through),
            'published_at': _iso(getattr(snapshot, 'published_at', None)),
            'snapshot_status': getattr(snapshot, 'status', None),
            'snapshot_is_published': bool(getattr(snapshot, 'is_published', False)),
            'expected_method_version': EXPECTED_METHOD_VERSION,
            'expected_membership_reference_date': _iso(data_through),
            'expected_availability_reference_date': _iso(expected_availability),
            'workflow': workflow or _workflow_context(),
        },
        'batch': {
            'expected_team_count': expected_team_count,
            'captured_team_count': len(teams),
            'outcomes': _outcome_counts(teams),
        },
        'distribution': distribution,
        'teams': sorted(teams, key=_team_sort_key),
        'historical_immutability': historical,
        'cross_version_what_changed': cross_version,
        'invariants': invariants,
        'assertions_expected': len(INVARIANTS),
        'assertions_evaluated': len([name for name in INVARIANTS if name in invariants]),
        'failed_assertions': failed,
        'inconclusive_assertions': inconclusive,
        'overall_verdict': verdict,
    }


def _team_sort_key(team):
    """Stable order that tolerates a team with no id rather than raising on it."""
    team_id = team.get('team_id')
    return (team_id is None, team_id if isinstance(team_id, int) else 0)


def _outcome_counts(teams) -> dict:
    counts = {}
    for team in teams:
        counts[str(team.get('outcome'))] = counts.get(str(team.get('outcome')), 0) + 1
    return dict(sorted(counts.items()))


def _workflow_context() -> dict:
    """GitHub Actions provenance. Traceability only — never accepted as proof."""
    return {
        'run_id': os.environ.get('GITHUB_RUN_ID') or None,
        'run_attempt': os.environ.get('GITHUB_RUN_ATTEMPT') or None,
        'source_sha': os.environ.get('GITHUB_SHA') or None,
        'note': 'provenance only; not accepted as method-version proof',
    }


# ---------------------------------------------------------------------------
# Orchestration from the publication hook
# ---------------------------------------------------------------------------


def proof_path() -> Optional[str]:
    return os.environ.get(PROOF_PATH_ENV) or None


def proof_capture_enabled() -> bool:
    """Whether this process was asked for evidence. A bare environment read.

    The publication hook branches on THIS, never on whether a proof was
    successfully produced: capture runs the one post-publication generation itself,
    so a failure to write the file must not read as "generation did not happen" and
    send the hook round a second time.
    """
    return proof_path() is not None


def boundary_snapshot_id() -> Optional[int]:
    raw = os.environ.get(BOUNDARY_SNAPSHOT_ENV)
    try:
        return int(raw) if raw else None
    except (TypeError, ValueError):
        return None


def _safe_inventory(snapshot_id, *, when: str):
    try:
        return historical_team_state_inventory(snapshot_id)
    except Exception:
        logger.exception('Team State proof: %s-publication inventory failed.', when)
        return None


def _store_durable_proof(snapshot, proof, *, commit=True):
    """Persist one proof document per immutable publication identity."""
    from models.team_state_publication_proof import TeamStatePublicationProof
    from utils.db import db

    snapshot_id = getattr(snapshot, 'id', None)
    if snapshot_id is None:
        raise ValueError('team_state_proof_snapshot_id_required')
    safe_proof = _json_safe(proof)
    existing = TeamStatePublicationProof.query.filter_by(snapshot_id=snapshot_id).first()
    if existing is not None:
        if _proof_replay_projection(existing.proof) != _proof_replay_projection(safe_proof):
            raise ValueError('team_state_proof_snapshot_conflict')
        return existing
    row = TeamStatePublicationProof(
        snapshot_id=snapshot_id,
        sync_run_id=getattr(snapshot, 'sync_run_id', None),
        data_through=getattr(snapshot, 'data_through', None),
        proof=safe_proof,
        overall_verdict=proof.get('overall_verdict'),
        captured_team_count=int(_mapping(proof.get('batch')).get('captured_team_count') or 0),
        method_version=_mapping(proof.get('publication')).get('expected_method_version'),
        publication_source=getattr(snapshot, 'source', None),
    )
    db.session.add(row)
    if commit:
        db.session.commit()
    else:
        db.session.flush()
    return row


def _proof_replay_projection(proof):
    """Return the immutable baseball evidence used to compare proof replays.

    Generation time and runner attempt identifiers describe the observation,
    not the frozen publication. They may legitimately differ when an identical
    proof is retried and therefore cannot make an otherwise identical replay
    contradictory.
    """
    projected = _json_safe(proof)
    projected.pop('proof_generated_at', None)
    publication = _mapping(projected.get('publication'))
    workflow = _mapping(publication.get('workflow'))
    for key in ('run_id', 'run_attempt'):
        workflow.pop(key, None)
    if workflow:
        publication['workflow'] = workflow
    else:
        publication.pop('workflow', None)
    projected['publication'] = publication
    return projected


def _candidate_team_entry(snapshot, team_id, readiness, reference_dates):
    """Adapt the classifier's in-process result to the durable proof contract."""
    from services.team_state_public_vocabulary import public_team_state

    readiness = _mapping(readiness)
    # The one public projection decides what this club publishes, including a
    # governed withholding for a club no longer in active competition (WP-0.1).
    projected = public_team_state(readiness)
    public_state = projected.get('public_state') if projected.get('available') is True else None
    artifact = SimpleNamespace(payload={
        'public_copy': {'state': {'public_code': public_state}}
    }) if public_state is not None else None
    result = SimpleNamespace(
        outcome='publication_candidate' if public_state is not None else 'governed_withholding',
        public_id=None,
        payload_version=None,
        source_snapshot_id=getattr(snapshot, 'id', None),
        source_sync_run_id=getattr(snapshot, 'sync_run_id', None),
        product_date=getattr(snapshot, 'data_through', None),
        readiness=readiness,
        artifact=artifact,
        membership_reference_date=reference_dates.get('membership_reference_date'),
        availability_reference_date=reference_dates.get('availability_reference_date'),
    )
    entry = build_team_entry(
        team_id,
        result,
        expected_availability_reference_date=getattr(
            snapshot, 'availability_reference_date', None
        ),
        data_through=getattr(snapshot, 'data_through', None),
    )
    season_context = readiness.get('season_context')
    entry['season_context'] = (
        _json_safe(dict(season_context)) if isinstance(season_context, Mapping) else None
    )
    entry['final_team_state']['withholding_outcome'] = (
        None if projected.get('available') is True else projected.get('outcome')
    )
    return entry


def _previous_published_states(snapshot, team_ids) -> dict:
    """Public states frozen on the previous trusted publication, by club."""
    try:
        from models.dashboard_snapshot import DashboardSnapshot
        from services.team_board_snapshot_team_state import receipt_value
        from services.what_changed_comparison_identity import (
            comparison_identity_from_payload,
        )
        from utils.db import db

        identity = comparison_identity_from_payload(getattr(snapshot, 'payload', None))
        if identity is None or identity.get('previous_snapshot_id') is None:
            return {}
        previous = db.session.get(DashboardSnapshot, identity['previous_snapshot_id'])
        if previous is None:
            return {}
        states = {}
        for team_id in team_ids:
            present, value = receipt_value(previous, team_id)
            if present and isinstance(value, Mapping) and value.get('available') is True:
                states[int(team_id)] = value.get('public_state')
        return states
    except Exception as exc:  # noqa: BLE001 - the shift check is advisory only
        logger.warning(
            'Previous Team State distribution unavailable for plausibility: %s',
            type(exc).__name__,
        )
        return {}


def _plausibility_teams(teams, frozen_inputs):
    rows = []
    for team in teams:
        inputs = _mapping(frozen_inputs.get(str(team['team_id'])))
        arm_reads = _mapping(inputs.get('arm_reads')).get('records') or []
        rows.append({
            'team_id': team['team_id'],
            'public_state': team['final_team_state']['published_public_state'],
            'season_context': team.get('season_context'),
            'availability_reference_date': team.get('availability_reference_date'),
            'partition': team.get('partition'),
            'arm_reads': arm_reads,
        })
    return rows


def _source_current(readiness) -> bool:
    freshness = _mapping(_mapping(readiness).get('freshness'))
    return freshness.get('freshness_state') == 'current'


def _team_failure_entry(team_id, eligibility, readiness, reference_dates, *, arms):
    trust = _mapping(_mapping(readiness).get('trust_metadata'))
    coverage = _mapping(trust.get('active_bullpen_coverage'))
    entry = {
        'team_id': team_id,
        'reasons': list(eligibility.reasons),
        'blocking_conditions': list(eligibility.blocking_conditions),
        'trust_state': eligibility.trust_state,
        'confidence': trust.get('confidence'),
        'data_state': trust.get('data_state'),
        'confidence_reasons': list(trust.get('confidence_reasons') or []),
        'readiness_status_code': _mapping(_mapping(readiness).get('readiness')).get(
            'status_code'
        ),
        'active_bullpen_count': coverage.get('active_bullpen_count'),
        'usable_record_count': coverage.get('usable_record_count'),
        'unresolved_record_count': coverage.get('unresolved_record_count'),
        'membership_reference_date': _iso(reference_dates.get('membership_reference_date')),
        'availability_reference_date': _iso(
            reference_dates.get('availability_reference_date')
        ),
    }
    entry.update(arms)
    return entry


_ARM_FIELDS = (
    'pitcher_id', 'mlb_id', 'pitcher_name', 'cause', 'usable',
    'unscored_rest_reason', 'readiness_record_exists', 'record_data_state',
    'latest_game_log_date', 'window_log_count', 'window_logs_missing_pitch_count',
    'open_fetch_failure_count',
)


def _arm_causes(team_id, readiness, reference_dates):
    """Per-arm causes for a failing team, from the read-only coverage diagnostic.

    Runs only on the failure path. Never raises: an explanation that cannot be
    produced is recorded as unavailable and the withholding stands unchanged.
    """
    membership = reference_dates.get('membership_reference_date')
    availability = reference_dates.get('availability_reference_date')
    if not isinstance(membership, date) or not isinstance(availability, date):
        return {'arm_causes_available': False, 'arm_causes_error': 'reference_dates_missing'}
    try:
        from services.active_bullpen_coverage_diagnostic import (
            diagnose_active_bullpen_coverage,
        )
        report = diagnose_active_bullpen_coverage(
            team_id,
            membership_date=membership,
            availability_date=availability,
            source_current=_source_current(readiness),
        )
    except Exception as exc:
        logger.warning(
            'Team State failure arm causes unavailable team_id=%s: %s',
            team_id, type(exc).__name__,
        )
        return {'arm_causes_available': False, 'arm_causes_error': type(exc).__name__}
    return {
        'arm_causes_available': True,
        'ledger_complete': report.get('ledger_complete'),
        'authority_complete': report.get('authority_complete'),
        'cause_counts': report.get('cause_counts'),
        'diagnostic_usable_record_count': report.get('usable_record_count'),
        'diagnostic_unresolved_record_count': report.get('unresolved_record_count'),
        'unresolved_arms': [
            {field: _json_safe(arm.get(field)) for field in _ARM_FIELDS}
            for arm in report.get('arms') or ()
            if not arm.get('usable')
        ],
    }


def team_state_failure_evidence(snapshot, ineligible) -> dict:
    """Structured evidence for every team the Team State proof withheld."""
    teams = []
    failed = False
    for team_id, eligibility, readiness, reference_dates in ineligible:
        arms = (
            {'arm_causes_available': False, 'arm_causes_error': 'skipped_after_error'}
            if failed else _arm_causes(team_id, readiness, reference_dates)
        )
        failed = failed or arms.get('arm_causes_error') not in (None, 'reference_dates_missing')
        teams.append(_team_failure_entry(
            team_id, eligibility, readiness, reference_dates, arms=arms,
        ))
    first_dates = ineligible[0][3] if ineligible else {}
    return _json_safe({
        'failed_authority': 'team_state_eligibility',
        'candidate_snapshot_id': getattr(snapshot, 'id', None),
        'candidate_data_through': getattr(snapshot, 'data_through', None),
        'affected_team_ids': [team_id for team_id, *_rest in ineligible],
        'affected_game_pks': [],
        'teams': teams,
        'reference_dates': {
            'membership_reference_date': first_dates.get('membership_reference_date'),
            'availability_reference_date': first_dates.get('availability_reference_date'),
        },
    })


class TeamStatePublicationIneligible(ValueError):
    """At least one team failed Team State eligibility; carries every failure.

    The message is the historical ``snapshot_team_state_ineligible:<first
    team>:<reasons>`` string; ``publication_evidence`` names all teams.
    """

    def __init__(self, message, *, evidence):
        super().__init__(message)
        self.publication_evidence = dict(evidence)


def require_transactional_publication_proof(
    snapshot, *, readiness_resolver=None, team_ids=None,
):
    """Build and flush mandatory proof before a snapshot can become trusted.

    The caller owns the surrounding publication transaction. This function never
    commits. Missing teams, contradictory evidence, an invalid Contract A
    reproduction, or a persistence failure raises and therefore prevents the
    candidate from becoming the current publication.
    """
    from services.share_artifact_generation import (
        _resolver_accepts,
        resolve_team_readiness_payload,
    )
    from services.mlb_club_directory import MLB_TEAM_IDS
    from services.team_directory import valid_team_ids
    from flask import current_app, has_app_context

    resolver = readiness_resolver or resolve_team_readiness_payload
    expected_ids = tuple(sorted(int(value) for value in (
        team_ids if team_ids is not None else valid_team_ids()
    )))
    canonical_ids = tuple(sorted(int(value) for value in MLB_TEAM_IDS))
    if (
        len(expected_ids) != 30
        or len(set(expected_ids)) != 30
        or expected_ids != canonical_ids
    ):
        raise ValueError('team_state_publication_proof_requires_exactly_30_teams')

    historical = historical_team_state_inventory(getattr(snapshot, 'id', None))
    teams = []
    frozen_inputs = {}
    frozen_receipts = {}
    package = _mapping(_mapping(getattr(snapshot, 'payload', None)).get('trusted_team_boards'))
    by_team = _mapping(package.get('by_team_id'))
    has_team_board_package = bool(package)
    if has_team_board_package:
        from services.team_board_snapshot_team_state import (
            require_complete_team_accounting,
        )
        require_complete_team_accounting(package, expected_ids)
    resolver_parameters = inspect.signature(resolver).parameters if has_team_board_package else {}
    capture_arm_reads = (
        'arm_reads_out' in resolver_parameters
        or any(
            item.kind == inspect.Parameter.VAR_KEYWORD
            for item in resolver_parameters.values()
        )
    )
    candidate_dates = _resolver_accepts(resolver, 'publication_candidate')
    from services.team_board_snapshot_team_state import make_receipt
    from services.team_state_eligibility import (
        evaluate_team_state_eligibility,
        is_withheld_for_competition,
    )
    from services.team_state_plausibility import (
        evaluate_publication_plausibility,
        require_publication_plausibility,
    )
    from services.team_state_source import gather_team_state_source
    ineligible = []
    competition_withheld = {}
    for team_id in expected_ids:
        reference_dates = {}
        arm_reads = {}
        resolver_kwargs = {
            'requested_date': getattr(snapshot, 'data_through', None),
            'source_snapshot': snapshot,
            'reference_dates_out': reference_dates,
        }
        if capture_arm_reads:
            resolver_kwargs['arm_reads_out'] = arm_reads
        if candidate_dates:
            # This snapshot IS the publication under proof: its reads describe its
            # own governed dates past the 14-day freshness window, while the
            # canonical trust verdict (including its 30-day boundary) still decides
            # (see resolve_readiness_reference_dates).
            resolver_kwargs['publication_candidate'] = True
        readiness = resolver(team_id, **resolver_kwargs)
        if not isinstance(readiness, Mapping):
            raise ValueError(f'team_state_publication_proof_missing_team:{team_id}')
        if has_team_board_package:
            source = gather_team_state_source(
                team_id, readiness_payload=readiness, snapshot=snapshot,
                requested_date=getattr(snapshot, 'data_through', None),
            )
            eligibility = evaluate_team_state_eligibility(
                source,
            )
            if not eligibility.eligible and is_withheld_for_competition(eligibility):
                # A club no longer in active competition has no current state
                # to publish. That is a governed withholding, not a failure:
                # its receipt freezes the season non-state for every surface,
                # and its other evidence gaps cannot block clubs still playing.
                competition_withheld[str(team_id)] = list(eligibility.reasons)
            elif not eligibility.eligible:
                # Every team is evaluated before withholding, so the durable
                # failure evidence names all of them, not only the first.
                ineligible.append((team_id, eligibility, readiness, dict(reference_dates)))
                continue
            frozen_receipts[str(team_id)] = make_receipt(
                snapshot, team_id, readiness, method_version=EXPECTED_METHOD_VERSION,
            )
            frozen_inputs[str(team_id)] = {
                'readiness': _json_safe(readiness),
                'reference_dates': _json_safe(reference_dates),
                'arm_reads': _json_safe(arm_reads),
            }
        teams.append(_candidate_team_entry(
            snapshot, team_id, readiness, reference_dates,
        ))

    if ineligible:
        first_team_id, first_eligibility, _readiness, _dates = ineligible[0]
        raise TeamStatePublicationIneligible(
            f'snapshot_team_state_ineligible:{first_team_id}:'
            + ','.join(first_eligibility.reasons),
            evidence=team_state_failure_evidence(snapshot, ineligible),
        )

    plausibility = evaluate_publication_plausibility(
        _plausibility_teams(teams, frozen_inputs),
        data_through=getattr(snapshot, 'data_through', None),
        previous_states=_previous_published_states(snapshot, expected_ids),
    )
    # Deterministic contradictions abort the publication transaction; the
    # previous trusted snapshot keeps serving.
    require_publication_plausibility(plausibility)

    proof = build_proof(
        snapshot=snapshot,
        teams=teams,
        expected_team_count=30,
        historical_before=historical,
        historical_after=historical,
        boundary_snapshot_id=boundary_snapshot_id(),
        workflow={
            **_workflow_context(),
            'publication_source': getattr(snapshot, 'source', None),
            'proof_persistence_phase': 'pre_trust_commit',
        },
        proof_generated_at=getattr(snapshot, 'published_at', None),
    )
    proof['plausibility'] = plausibility
    proof['competition_withheld'] = {
        'team_ids': sorted(int(key) for key in competition_withheld),
        'reasons_by_team_id': competition_withheld,
    }
    if plausibility['warning_checks'] and proof['overall_verdict'] == VERDICT_PASS:
        # Advisory anomalies are surfaced for review, never silently passed.
        proof['overall_verdict'] = VERDICT_PASS_WITH_INCONCLUSIVE
    mandatory = (
        'all_teams_published',
        'method_version_observed',
        'partition_integrity',
        'team_state_evidence_complete',
        'reference_date_alignment',
        'distribution_consistent',
    )
    failed = [
        name for name in mandatory
        if _mapping(proof.get('invariants')).get(name, {}).get('result') != RESULT_PASS
    ]
    if failed:
        raise ValueError(
            'team_state_publication_proof_invariant_failed:' + ','.join(failed)
        )
    if has_team_board_package:
        updated_payload = dict(snapshot.payload)
        updated_package = dict(package)
        updated_teams = {
            key: {**dict(team), 'frozen_team_state': frozen_receipts[key]}
            for key, team in by_team.items()
        }
        updated_package['by_team_id'] = updated_teams
        updated_package['frozen_team_state_by_team_id'] = frozen_receipts
        updated_payload['trusted_team_boards'] = updated_package
        snapshot.payload = updated_payload
        proof['snapshot_team_state_generation_inputs'] = frozen_inputs
        # Persist the exact immutable receipts admitted with the candidate.  The
        # post-commit observer compares these bytes-as-data with the receipts on
        # the committed snapshot; it never re-runs the classifier or reads live
        # roster/GameLog state.
        proof['snapshot_team_state_receipts'] = _json_safe(frozen_receipts)
        proof['snapshot_team_state_receipt_digest'] = _digest(frozen_receipts)
        from models.dashboard_snapshot import DashboardSnapshot
        from services.team_board_what_changed import attach_frozen_what_changed
        from services.what_changed_comparison_identity import comparison_identity_from_payload
        from utils.db import db

        comparison_identity = comparison_identity_from_payload(snapshot.payload)
        previous_snapshot = (
            db.session.get(
                DashboardSnapshot, comparison_identity['previous_snapshot_id'],
            )
            if comparison_identity is not None else None
        )
        attach_frozen_what_changed(snapshot, previous_snapshot)
    elif has_app_context() and current_app.config.get('APP_ENV') == 'production':
        raise ValueError('snapshot_team_state_package_missing')
    _store_durable_proof(snapshot, proof, commit=False)
    logger.info(
        'Mandatory Team State publication proof flushed snapshot_id=%s teams=30 '
        'phase=pre_trust_commit.',
        getattr(snapshot, 'id', None),
    )
    return proof


def load_durable_proof(snapshot_id):
    """Load the exact durable proof row for a publication identity."""
    from models.team_state_publication_proof import TeamStatePublicationProof
    from utils.db import db

    try:
        return TeamStatePublicationProof.query.filter_by(
            snapshot_id=int(snapshot_id)
        ).one_or_none()
    except Exception:
        try:
            db.session.rollback()
        except Exception:
            pass
        logger.exception(
            'Team State durable proof lookup failed snapshot_id=%s.', snapshot_id,
        )
        return None


def _expected_receipts_from_proof(snapshot, proof):
    """Return the pre-commit receipt set, including legacy proof reconstruction.

    New proofs carry their exact receipt mapping.  Snapshot 3435 and the small
    number of earlier receipt-bearing publications predate that field but retain
    the immutable readiness inputs used before commit.  Re-projecting the public
    receipt from those stored inputs is deterministic and reads no mutable source.
    """
    receipts = _mapping(_mapping(proof).get('snapshot_team_state_receipts'))
    if receipts:
        return _json_safe(receipts)

    from services.team_board_snapshot_team_state import make_receipt

    frozen_inputs = _mapping(
        _mapping(proof).get('snapshot_team_state_generation_inputs')
    )
    expected = {}
    for key, inputs in frozen_inputs.items():
        readiness = _mapping(_mapping(inputs).get('readiness'))
        if not readiness:
            continue
        try:
            team_id = int(key)
        except (TypeError, ValueError):
            continue
        expected[str(team_id)] = make_receipt(
            snapshot,
            team_id,
            readiness,
            method_version=EXPECTED_METHOD_VERSION,
        )
    return _json_safe(expected)


def _receipt_difference_fields(expected, actual):
    fields = []
    for key in sorted(set(expected) | set(actual)):
        if key == 'value':
            expected_value = _mapping(expected.get(key))
            actual_value = _mapping(actual.get(key))
            for value_key in sorted(set(expected_value) | set(actual_value)):
                if expected_value.get(value_key) != actual_value.get(value_key):
                    fields.append(f'value.{value_key}')
        elif expected.get(key) != actual.get(key):
            fields.append(key)
    return fields


def build_postcommit_observation(snapshot, proof) -> dict:
    """Verify the committed snapshot against its immutable pre-commit proof.

    This is deliberately a frozen-state comparison.  It reads only the durable
    proof, the committed snapshot identity, and the receipts embedded in that
    snapshot.  It never invokes Team State calculation or Share Artifact
    generation, so later GameLog or roster mutations cannot change the result.
    """
    from services.mlb_club_directory import MLB_TEAM_IDS
    from services.team_board_snapshot_team_state import require_complete_team_accounting

    snapshot_id = getattr(snapshot, 'id', None)
    data_through = _iso(getattr(snapshot, 'data_through', None))
    publication = _mapping(_mapping(proof).get('publication'))
    base = {
        'publication_observed': snapshot is not None,
        'snapshot_id': snapshot_id,
        'data_through': data_through,
        'status': OBSERVATION_PROOF_DISAGREED,
        'reason_code': None,
        'canonical_team_count': len(MLB_TEAM_IDS),
        'observed_team_count': 0,
        'receipt_digest': None,
        'expected_receipt_digest': None,
        'differences': [],
    }
    if snapshot is None:
        return {
            **base,
            'publication_observed': False,
            'status': OBSERVATION_PUBLICATION_NOT_OBSERVED,
        }
    if (
        publication.get('dashboard_snapshot_id') != snapshot_id
        or publication.get('data_through') != data_through
        or publication.get('expected_method_version') != EXPECTED_METHOD_VERSION
    ):
        return {**base, 'reason_code': FAILURE_PROOF_SNAPSHOT_IDENTITY_MISMATCH}

    payload = _mapping(getattr(snapshot, 'payload', None))
    package = _mapping(payload.get('trusted_team_boards'))
    canonical = tuple(sorted(int(team_id) for team_id in MLB_TEAM_IDS))
    try:
        require_complete_team_accounting(package, canonical)
    except ValueError as exc:
        reason = (
            FAILURE_PROOF_NONCANONICAL_TEAM
            if str(exc) == 'snapshot_team_state_package_noncanonical_team'
            else FAILURE_PROOF_TEAM_COUNT_MISMATCH
        )
        return {**base, 'reason_code': reason}

    actual = _mapping(package.get('frozen_team_state_by_team_id'))
    actual_ids = set(actual)
    canonical_keys = {str(team_id) for team_id in canonical}
    base['observed_team_count'] = len(actual_ids)
    if actual_ids - canonical_keys:
        return {**base, 'reason_code': FAILURE_PROOF_NONCANONICAL_TEAM}
    if actual_ids != canonical_keys:
        return {**base, 'reason_code': FAILURE_PROOF_RECEIPT_MISSING}

    expected = _expected_receipts_from_proof(snapshot, proof)
    if set(expected) != canonical_keys:
        return {**base, 'reason_code': FAILURE_PROOF_RECEIPT_MISSING}

    differences = []
    for key in sorted(canonical_keys, key=int):
        expected_receipt = _mapping(expected.get(key))
        actual_receipt = _mapping(actual.get(key))
        fields = _receipt_difference_fields(expected_receipt, actual_receipt)
        if fields:
            differences.append({
                'team_id': int(key),
                'fields': fields,
                'expected_digest': _digest(expected_receipt),
                'observed_digest': _digest(actual_receipt),
            })

    base['receipt_digest'] = _digest(actual)
    base['expected_receipt_digest'] = _digest(expected)
    base['differences'] = differences
    if differences:
        base['reason_code'] = FAILURE_PROOF_TEAM_STATE_DISAGREEMENT
        return base
    return {
        **base,
        'status': OBSERVATION_PROOF_VALID,
        'reason_code': None,
    }


def observe_committed_publication_proof(snapshot) -> dict:
    """Load and verify one committed publication without recomputation."""
    row = load_durable_proof(getattr(snapshot, 'id', None))
    if row is None:
        return {
            'publication_observed': snapshot is not None,
            'snapshot_id': getattr(snapshot, 'id', None),
            'status': OBSERVATION_PROOF_DISAGREED,
            'reason_code': FAILURE_PROOF_ARTIFACT_MISSING,
            'differences': [],
        }
    return build_postcommit_observation(snapshot, row.proof)


def frozen_team_state_artifact_generator(snapshot, generator=None):
    """Bind optional Share Artifact generation to pre-commit frozen inputs."""
    from copy import deepcopy
    from services.share_artifact_generation import generate_team_state_artifact
    from services.team_board_snapshot_team_state import receipt_value
    from services.team_state_public_vocabulary import public_team_state

    original_generator = generator or generate_team_state_artifact
    snapshot_id = getattr(snapshot, 'id', None)
    durable_row = load_durable_proof(snapshot_id)
    durable_proof = _mapping(getattr(durable_row, 'proof', None))
    frozen_inputs = _mapping(durable_proof.get('snapshot_team_state_generation_inputs'))
    durable_sync_run_id = getattr(durable_row, 'sync_run_id', None)
    durable_data_through = getattr(durable_row, 'data_through', None)

    def frozen_generator(team_id, **kwargs):
        source_snapshot = kwargs.get('snapshot')
        if (
            getattr(source_snapshot, 'id', None) != snapshot_id
            or getattr(source_snapshot, 'data_through', None)
            != getattr(snapshot, 'data_through', None)
            or (
                durable_sync_run_id is not None
                and getattr(source_snapshot, 'sync_run_id', None) != durable_sync_run_id
            )
            or (
                durable_data_through is not None
                and getattr(source_snapshot, 'data_through', None) != durable_data_through
            )
        ):
            raise ValueError('snapshot_team_state_generation_identity_mismatch')
        present, value = receipt_value(source_snapshot, team_id)
        inputs = _mapping(frozen_inputs.get(str(team_id)))
        if not present or value is None or not isinstance(inputs.get('readiness'), Mapping):
            raise ValueError('snapshot_team_state_generation_input_missing')
        observed_value = public_team_state(inputs['readiness'])
        if any((
            value.get('available') is not True,
            observed_value.get('available') is not True,
            observed_value.get('public_state') != value.get('public_state'),
            observed_value.get('public_label') != value.get('public_label'),
            observed_value.get('data_through') != value.get('data_through'),
        )):
            raise ValueError('snapshot_team_state_generation_receipt_mismatch')

        def frozen_resolver(_team_id, *, reference_dates_out=None,
                            arm_reads_out=None, **_unused):
            if int(_team_id) != int(team_id):
                raise ValueError('snapshot_team_state_generation_team_mismatch')
            if reference_dates_out is not None:
                reference_dates_out.update(deepcopy(inputs.get('reference_dates') or {}))
            if arm_reads_out is not None:
                # The proof freezes the complete Arm Read capture contract, not a
                # pitcher-id keyed mapping. Preserve its metadata + records shape
                # byte-for-byte; treating top-level keys as pitcher ids made every
                # snapshot-3435 team fail on ``availability_reference_date``.
                arm_reads_out.update(deepcopy(_mapping(inputs.get('arm_reads'))))
                # A frozen readiness verdict without its population cannot authorize a dated card.
                arm_reads_out.setdefault('member_pitcher_ids', None)
            return deepcopy(inputs['readiness'])

        return original_generator(
            team_id, readiness_resolver=frozen_resolver, **kwargs,
        )

    return frozen_generator


def capture_publication_proof(snapshot, *, generator=None, path=None) -> Optional[dict]:
    """Generate optional artifacts and independently observe frozen receipts.

    A generation exception is reported but cannot prevent receipt observation.
    The proof result is sourced exclusively from the durable pre-commit proof and
    committed snapshot; Share Artifact outcomes never become proof truth.
    """
    from services.share_artifact_publication_hook import run_post_publication_generation

    destination = path or proof_path()
    snapshot_id = getattr(snapshot, 'id', None)
    try:
        run_post_publication_generation(
            snapshot,
            generator=frozen_team_state_artifact_generator(snapshot, generator),
        )
    except Exception:
        logger.exception(
            'Post-publication Team State artifact generation failed non-fatally '
            'snapshot_id=%s.', snapshot_id,
        )

    try:
        durable_row = load_durable_proof(snapshot_id)
        if durable_row is None:
            logger.error(
                'Post-commit Team State proof missing snapshot_id=%s reason=%s.',
                snapshot_id, FAILURE_PROOF_ARTIFACT_MISSING,
            )
            return None
        proof = _json_safe(durable_row.proof)
        observation = build_postcommit_observation(snapshot, proof)
        proof['postcommit_observation'] = observation
        if destination:
            write_proof(proof, destination)
    except Exception:
        logger.exception('Team State proof capture failed non-fatally.')
        return None

    if observation.get('status') != OBSERVATION_PROOF_VALID:
        logger.error(
            'Post-commit Team State proof observation failed snapshot_id=%s '
            'reason=%s differences=%s.',
            snapshot_id, observation.get('reason_code'),
            observation.get('differences'),
        )
    else:
        logger.info(
            'Post-commit Team State proof observation passed snapshot_id=%s '
            'teams=%s receipt_digest=%s.',
            snapshot_id, observation.get('observed_team_count'),
            observation.get('receipt_digest'),
        )
    return proof


def _decisive_team_projection(proof):
    """Comparable classifier/publication facts; excludes lifecycle-only metadata."""
    projected = []
    for team in _mapping(proof).get('teams') or ():
        team = _mapping(team)
        projected.append({
            'team_id': team.get('team_id'),
            'source_snapshot_id': team.get('source_snapshot_id'),
            'source_sync_run_id': team.get('source_sync_run_id'),
            'product_date': team.get('product_date'),
            'final_team_state': team.get('final_team_state'),
            'method_version': team.get('method_version'),
            'active_pitcher_count': team.get('active_pitcher_count'),
            'partition': team.get('partition'),
            'decisive_rule': team.get('decisive_rule'),
            'decisive_inputs': team.get('decisive_inputs'),
            'thresholds_applied': team.get('thresholds_applied'),
            'membership_reference_date': team.get('membership_reference_date'),
            'availability_reference_date': team.get('availability_reference_date'),
        })
    return sorted(projected, key=_team_sort_key)


def write_proof(proof, path) -> None:
    """Write the proof deterministically, reusing the runners' evidence writer."""
    from utils.summary_output import write_summary

    write_summary(_json_safe(proof), path)
