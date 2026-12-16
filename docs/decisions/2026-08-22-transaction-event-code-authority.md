# Transaction Event Code Authority

Date: 2026-08-22
Status: Accepted

## Decision

The structured MLB transaction codes `CU`, `DES`, and `SE` are governed as
one-to-one aliases of existing canonical BaseballOS transaction categories:

- `CU` to `recall`
- `DES` to `dfa`
- `SE` to `contract_selection`

The MLB transaction source identifies these codes respectively as `Recalled`,
`Designated for Assignment`, and `Selected`. Ingestion normalizes the structured
code directly; transaction description text is not parsed and the public reader
does not carry raw-code aliases.

Existing backend-authored public labels and descriptions remain authoritative.
No public category or response field is added.

## Persistence and correction

`PlayerTransaction.normalized_category` remains the persisted event authority.
Natural transaction resync applies the deterministic mapping through the
existing source-correction policy, which may correct a current-window row that
was previously stored as `unknown`. This decision authorizes no bespoke
backfill, replay, or request-time reconstruction.

Transaction date, transaction key, participant qualification, canonical
pitcher linkage, `from_team_id`, `to_team_id`, roster alignment, and source
window semantics are unchanged.

## Fail-closed boundary

`SC`, `ASG`, `CLW`, and `SFA` remain unresolved. `SC` is heterogeneous, while
the other codes require separate public-taxonomy or materiality decisions.
Malformed, ambiguous, and all other unknown structured codes also remain
`unknown`; no generic fallback category is introduced.

## Scope

This decision changes transaction event-category authority only. It does not
change transaction participant qualification, historical team attribution,
Roster Context, Off-Active Count, active bullpen membership, Team State, Rest
Status, workload, Rotation Impact, Performance, Recent Relief Work, or frontend
presentation.

## December 16, 2026 amendment to O-010

Accepted for candidate implementation. MLB supplies the heterogeneous code SC for both an explicit IL placement and an explicit return from the IL. The August structured aliases remain authoritative. Only SC with type description “Status Change” can enter the following narrower rule in the ordinary confirmed transaction-window projector.

1. Match one retained official object to its canonical transaction ID, player ID, transaction date, both clubs and structured effective and resolution dates. Duplicate objects for the same participant cannot supply the classification.
2. Require the official destination club name, “placed” or “activated”, a documented position token, the exact official player name, and respectively “on the” or “from the” followed by “injured list”, optionally qualified by 7-, 10-, 15- or 60-day duration. The bare form supplies no duration. A full stop ends the movement sentence. A placement may have a separately delimited nominal reason matching the closed SQL grammar. The reason contributes no facts to the product.
3. Require an effective date. Same-day movement requires the unmodified sentence. An earlier placement requires “retroactive to” and the exact English calendar date corresponding to the structured effective date. A supplied resolution date must agree. Reject future effective dates, unsupported extra fields, negation, extra actions, transfers, missing descriptions and conflicting qualifiers. Unsupported forms retain the existing unknown state.
4. Record the existing category, flags, duration and qualified retroactive date in a versioned ledger fact. Its SC code, MLB identity, immutable source bytes, fetch and canonical revision identify the classification provenance. Readers may label this rule only for a positively versioned published SC IL movement. Never derive a public event from unprojected source text.
5. Previously sealed historical repairs retain their pinned postimages. The complete-window corroboration gate, original observations and historical publications retain their existing authority. This decision does not authorize rewriting past records, resolving transaction identities, or publishing individually inferred memberships.

The executable grammar is the writer's `backend/sync_v3/sc_injured_list.sql`. Forms outside that grammar may still describe real movements. They require qualified evidence before BaseballOS can classify them.
