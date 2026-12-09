# PP-03 implementation

The second tab on the existing pitcher profile opens a bounded workload analysis. Overview remains the default. The shell retains its own roster, arm read, observed role and evidence dates while the reader moves between dates, seasons and clubs. A link from the Overview chart opens the analysis. The other four module slots remain unpublished.

## Review revisions

| Repository | Local branch | Implementation commit |
|---|---|---|
| NickolisK24/baseballos-sync-v3-execution | feat/pp03-workload-deployment | 3589d2e5fc3741b7ce5f3892e8b09549e1946764 |
| NickolisK24/bullpen-intel-engine | feat/pp03-workload-deployment | d56ccd82e0ed88121e7bfab29b272f8ca0a100a4 |

The private branch starts at the accepted repair commit 44c1772611118d5cd68415b934cc79c46b65d6c8. The application branch starts at the repair documentation closeout c0ae9054d168b5f49f8d1aba882accb9d048004d. Its frontend tree at that point matches the deployed frontend. Prior documentation commits are already in this branch’s ancestry.

Before editing, Vercel confirmed the READY production alias at 96af8142ebce57a8c2337a1414659cc43f739a3f, deployment dpl_3Xj3cf2XvK4Yyz1URVo48QGuo8cQ. Render confirmed live API 150ca38498cee2d8d47a39283b625604b077e73e (dep-dccqvtu1egvs73e9m2tg) and scheduled writer 300e846642b5644a133bfd904ce3caf7d74247fc (dep-dcbkdiuk1f9s738nib5g). A read-only schema check confirmed both existing normalized play-by-play relations used by the analytical projection.

## Files changed

| Repository paths | Change |
|---|---|
| Private backend/api/pitcher_appearance_ledger.py | Adds a sibling GET and shares bounded ID/error/no-store handling with the existing ledger. |
| Private backend/services/pitcher_appearance_ledger.py | Exposes the existing date and population-parameter builders to analytical projections. The PP-02 SQL population and page contract are unchanged. |
| Private backend/services/pitcher_workload.py and pitcher_workload.sql | Project the complete bounded population, qualify relief-entry evidence, calculate summaries and intervals, reuse governed distribution and movement authorities. |
| Private backend/tests/test_pitcher_appearance_ledger.py | Exercises the analytical reader in PostgreSQL using the same ledger fixtures. |
| Application frontend/src/components/bullpen/PitcherDetail.jsx and PitcherOverview.jsx | Register the lazy module and provide the drill-down link. |
| Application frontend/src/components/bullpen/PitcherTrends.jsx and PitcherWorkload.jsx | Reuse the recorded-outing chart with a window-specific title and accessible game ID. Add filters, coverage, relief patterns, intervals, deployment distributions and comparison evidence. |
| Application frontend/src/utils/api.js | Registers the bounded GET with the existing request timeout and cancellation signal. |
| Application frontend/tests/browser/pitcherProfile.spec.mjs and pitcherWorkload.spec.mjs | Preserve the Overview regression assertions and test the second tab, keyboard navigation, history, errors, cancellation, layouts and a recovered traded-pitcher sample. |
| Application frontend/tests/browser/pp03-fixtures/ | competitive-14.json, competitive-3.json, offseason-shell.json, offseason-workload.json and recovered-blackburn.json. The analytical fixtures are actual local reader outputs. The offseason shell replays fields from the existing public API. |
| Application docs/design/pitcher-profile/pp-03/ | This report, API contract, calculation reference, verification report and three screenshots. |

## Release compatibility

Release the private API first after approval. Verify the new GET with a bounded historical window and verify the existing appearances and fatigue GETs. Then release the frontend through Vercel. Rolling the frontend back first removes the tab while leaving the additive API compatible with PP-01. Runtime release authorities are separate. The work requires no schema migration, index, provider acquisition, publication regeneration, writer activation, schedule change or new infrastructure. The implementation branches and review evidence are local.

## References

The [capability assessment](../PITCHER_PROFILE_CAPABILITY_ASSESSMENT.md), [matrix](../PITCHER_PROFILE_CAPABILITY_MATRIX.csv), [gap register](../PITCHER_PROFILE_DATA_GAP_REGISTER.md) and [blueprint](../PITCHER_PROFILE_IMPLEMENTATION_BLUEPRINT.md) distinguish recorded workload from governed availability. The December 9 inventory’s game-log leverage asset records an unverified positive-observation status. The approved second mockup guided the window strip, compact statistics, timeline and deployment panels. The Founder Field Guide and canonical domain and product standards govern labels, evidence dates and separation of role from readiness.

The PP-01 production closeout is recorded in application commit 5694ff0fc1a624d6982c66fe7bfc4efbf3d6b952. The [PP-02 contract](../pp-02/SHARED_APPEARANCE_LEDGER_CONTRACT.md), [PP-02 release](../pp-02/PRODUCTION_CLOSEOUT.md) and [historical repair closeout](../historical-appearance-integrity/HISTORICAL_APPEARANCE_PRODUCTION_CLOSEOUT.md) establish the recorded population. The repair counts remain dated observations. PP-03 performs only bounded pitcher reads.
