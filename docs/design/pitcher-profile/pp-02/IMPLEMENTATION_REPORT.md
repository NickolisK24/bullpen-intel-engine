# PP-02 implementation report

For the subsequent release decision, CI correction and production observations, see the [production closeout](PRODUCTION_CLOSEOUT.md).

**Decision for founder review, December 9, 2026.** Use one recorded-game selector for future pitcher analytics. It reads the existing PostgreSQL game logs, groups official schedule sides by game, reconciles available processing evidence, and returns one bounded page plus population coverage. The caller can bind subsequent reads to the same result or receive a conflict after a correction. PP-01 continues to load its original Overview.

## Source and release authority

| Surface | Confirmed production baseline before implementation | Review branch |
|---|---|---|
| Application and Vercel frontend | Vercel resolved baseballos.app to READY at `96af8142ebce57a8c2337a1414659cc43f739a3f`. The PP-01 closeout is in documentation commit `5694ff0fc1a624d6982c66fe7bfc4efbf3d6b952`. | `docs/pp-02-appearance-ledger` from the deployed application commit. Its four files are review documents. |
| Render production API | Live deployment `dep-dcbkdijrjlhs73fts9k0` at `300e846642b5644a133bfd904ce3caf7d74247fc`. Render uses the private execution repository, branch `release/dec6-offseason`, root `backend`, and `bash scripts/render_start.sh`. | `feat/pp-02-appearance-ledger`, implementation commit `d93c5f248a72f0b6201ccebd598ffb901c656143` in NickolisK24/baseballos-sync-v3-execution. |
| Render Continuous Updates writer | Live deployment `dep-dcbkdiuk1f9s738nib5g` at the same private SHA. | No writer changes or release required. |

The two repositories have independent release authority. A future release of this implementation belongs to the API service. Merging the documentation or releasing the Vercel frontend would leave the new endpoint absent. All PP-02 branches are local. The implementation requires no database migration, config change, cache service, source acquisition, writer cutover or frontend rebuild.

## Change inventory

All implementation paths are relative to the private repository.

| Files | Responsibility |
|---|---|
| `backend/services/pitcher_appearance_ledger.py` | Single service entry point, parameter validation, latest published date anchor, normalized identity and filters, continuation validation, missing states. |
| `backend/services/pitcher_appearance_population.sql`, `backend/services/pitcher_appearance_ledger.sql` | Composable qualified population and its summary/page projection. Together they execute as one bounded SQL statement. Future aggregates can reuse the same relation. |
| `backend/api/pitcher_appearance_ledger.py`, `backend/app.py` | Register the additive GET and serialize its result and errors. The existing pitcher routes retain their handlers. |
| `backend/tests/test_pitcher_appearance_ledger.py`, `backend/tests/ci_shard_manifest.json` | PostgreSQL scenarios and CI ownership of the new suite. |
| `backend/tests/freeze_policy.py`, `backend/tests/test_appearance_team_authority.py`, `backend/tests/test_qa_reconciliation_scenarios.py` | Both public-surface guards recognize exactly the new route file. Existing protected paths retain their guards. |

The public branch adds this report, the shared ledger contract, verification and performance report, and downstream integration map under `docs/design/pitcher-profile/pp-02/`. The exact documentation commit is included in the review handoff.

## Basis for the implementation

The five accepted planning artifacts, six mockups, founder field guide, canonical standards, December 9 inventory and private V3 field/component registers distinguish official source facts, confirmed final-game evidence, recorded pitching lines, and published intelligence. The tracker records historical club status independently of current roster membership. The mockups' leverage, historical roles and location plots require independent evidence. None are prerequisites for returning an identified appearance.

The legacy logs endpoint uses a wall-clock lookback and serializes the whole matching list. Recent-work supplies a small public summary. Neither exposes a date-bound, correction-aware ledger with club exclusions and coverage. The new endpoint reuses the canonical tables, database key constraints, official competition and finality vocabulary, published dashboard ordering, workload eligibility and the existing official-line receipt format. It adds no new pitcher statistics.

No existing consumer was migrated. The service boundary is useful immediately for future backend callers. The nearest existing consumers have materially different samples, publication rules or response shapes. Blackburn parity on the overlapping facts, byte parity on the legacy logs route, and the PP-01 browser results are recorded in the [verification report](VERIFICATION_AND_PERFORMANCE.md).

**Release disposition.** Ready for founder review as a recorded-facts contract. Immutable edition-wide historical selection remains unsupported. The API has local PostgreSQL and application-level verification. Production serving and production latency require a separately authorized API release. The private baseline's repository-wide CI inventory discrepancy is detailed in the verification report.
