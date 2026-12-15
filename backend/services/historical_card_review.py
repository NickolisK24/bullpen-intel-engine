"""Dated editorial addenda keyed to permanent, immutable publication identities."""
import json
from functools import lru_cache
from pathlib import Path


LEGACY_TEAM_STATE_VERSIONS = frozenset(('team-state-1.0.0', 'team-state-1.1.0', 'team-state-1.2.0'))
YANKEES_SEPTEMBER_24 = '45f198750c31443ca89cf223bc3a6b8b'


@lru_cache(maxsize=1)
def _review_index():
    path = Path(__file__).resolve().parents[1] / 'data' / 'historical_card_boundary_review.json'
    return json.loads(path.read_text())


def historical_card_notice(public_id, *, legacy_roster=False):
    flags = _review_index().get(public_id)
    if not flags:
        if legacy_roster:
            return ('The original edition records its game-through date and publication time. '
                    'It did not retain the full active-roster population used for the assessment. '
                    'Its historical roster boundary is unverified.')
        return None
    if public_id == YANKEES_SEPTEMBER_24:
        return ('Correction, December 15, 2026. Through September 24, David Bednar pitched '
                'once for three outs in the last three completed Yankees games '
                '(823494, 823492 and 823493). He pitched in 823492. Brendan Beck and '
                'Yerry De los Santos were outside the September 24 active roster. Their '
                'recalls were effective September 25. The original nine-arm denominator '
                'and state assessment are unverified.')
    notes = ['Historical qualification, December 15, 2026.']
    if 'game_population' in flags:
        notes.append('The stored three-game population differs from the retained schedule. '
                     'Window totals and dependent conclusions are under review.')
    elif 'game_order' in flags:
        notes.append('The same three games appear in a different order in the retained schedule.')
    if 'roster_conflict' in flags:
        notes.append('Dated roster records contradict at least one named membership in the original edition. '
                     'The published population, counts and dependent state are unverified.')
    if 'roster_unresolved' in flags:
        notes.append('Dated roster evidence is missing for at least one named pitcher. '
                     'Membership and dependent conclusions cannot be verified for that pitcher.')
    if not {'roster_conflict', 'roster_unresolved'}.intersection(flags) and legacy_roster:
        notes.append('The full active roster used for this edition was not frozen at the represented date.')
    return ' '.join(notes)
