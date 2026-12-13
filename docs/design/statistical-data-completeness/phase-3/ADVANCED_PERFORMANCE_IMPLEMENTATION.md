# Candidate implementation and release sequence

The existing Performance endpoint adds an `advanced` object to baseline, recent and split samples. New trend keys are avg, obp, slg, ops, babip, hr_per_bf and estimated_lob. Each window uses its actual ordered appearances and PP-02 game-ID tie breaker. Parameters, series navigation, count semantics and the existing fundamental rates remain compatible. The existing product witness query reads all selected source subjects in one statement. Each ratio exposes covered appearances, eligible components and display value. OPS refers to the OBP and SLG component pairs. HR/BF can use existing qualified Phase 1 inputs before a witness upgrade.

The Performance page adds opponent rates, expandable hit counts, rolling/split selection and a separately opened batted-ball panel. The panel reads the existing Arsenal route with section=contact_profile and the same season, club, role, competition and inclusive dates. It returns one aggregate row. Official trajectory and measured EV/LA reuse the same SQL expressions as Arsenal. Hard-hit reuses its call classifier and denominator. Changing pitch receipts invalidates the pitch selection independently of the line selection. Each read uses its own repeatable-read snapshot. The shell and Overview make no new calls.

## Proposed database change

The private change is confined to `backend/scripts/advanced_performance/project_counts.sql`. Replace the scalar allowlist and refresh function on the existing individual statistical witness. Retain the source revision, time and digest. Append a new schema-version-two observation with its predecessor. The latest witness, including an authoritative refusal, wins. The existing fetch/refusal triggers automatically maintain future witnesses. Existing season, round and box keys, row locks, payload validation, role ownership and grants are reused. Product access stays read-only. There is no new table, trigger, service, index, scheduled writer or raw-payload grant.

## Proposed release, subject to approval

1. Confirm approved function definitions and ownership against production. Check physical free disk, ordinary writer health, recovery and space for the batch, indexes, WAL and ordinary work above the 6 GB floor.
2. Install both reviewed function replacements in one transaction. Refresh existing individual-stat subjects through the same function in bounded committed batches with a durable last key. A retry of a current revision/version returns immediately. Capture before/after source identities, receipt counts, permission signatures and physical growth. Stop on unexpected source or rights changes.
3. Verify end-to-end counts against the attached census and recheck refusal, successor and the Chavez selection. Deploy reader first, verify representative filters and statistics, then release the frontend. Maintain independent pitch/PA and metric coverage. Validate signed recovery and previous profile modules.
4. For rollback restore the prior reader and frontend, then use the private rollback.sql containing the original functions. Preserve previously written valid observations and digests. Rollback does not delete provenance. Rehearse a subsequent corrected source before reactivation.

A historical refresh is optional for HR/BF and required for the expanded opponent-line fields. Hosted release checks and production population require separate authorization.

## Reference basis

The BaseballOS Constitution, Bullpen Intelligence Standard, Product Experience Standard, Frontend Design and Migration Specification, operations manual and Founder Field Guide establish the product, evidence and release boundaries. The inventory and capability assessment are discovery references. PP-02 supplies the selector, PP-05 supplies the individual-stat reader and PP-06 supplies pitch qualification. The Phase 1 and Phase 2 production closeouts, PP-06 field census, existing advanced-readiness register and current readbacks establish the measured coverage. Fresh source dispositions take precedence over historical coverage counts.
