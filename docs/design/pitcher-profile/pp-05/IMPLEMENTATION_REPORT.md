# PP-05 · Pitcher Performance

Performance is the fourth functional module. Its tab comes after Workload & Deployment and before Game Log. The shell, current roster identity, governed arm read and default Overview remain on the existing pitcher route. Overview retains its original compact relief performance reader and adds a link to the new tab.

| Repository | Branch | Implementation commit | Production base independently observed |
|---|---|---|---|
| baseballos-sync-v3-execution | codex/pp05-performance | `010e5ce52df1b98f1ef40d55b4f77e3b2d639fe2` | Render API `c48967ee2e8facf0b2ed671a7ce4a74bdf1357ab` |
| bullpen-intel-engine | codex/pp05-performance | `77808f790ee8f0a4e4bceb98dade6459b00a9d94` | Vercel frontend `f4103253121c34ae37d4039eeecb0bc194d978d5` |

Render independently reported the scheduled V3 writer at `300e846642b5644a133bfd904ce3caf7d74247fc`. The implementation is local for review. Release order is the private API first, verify the additive GET against representative public ledger selections, then release the application. The preceding frontend can use the new API revision. Reverting the frontend first preserves this compatibility. No migration, source retrieval job, publication transition or writer release is required.

## Implementation decisions

- The backend uses PP-02's parameter validation, pitcher identity, shared SQL population, official dates, qualified fields and historical attribution. One bounded projection supplies the baseline, recent window, rolling points, situational partitions and inherited receipts. The analytical reader performs its arithmetic on the server without walking ledger pages. The shared SQL validates game finality and receipt agreement before rows reach this reader.
- Individual rate rounding and domain consistency reuse the pitcher relief and team evidence helpers. The existing season/trailing-30-day Overview method keeps its established contract. The new method identifies filtered populations separately. Team Board metric qualification and statistical authority stay in their existing services.
- Performance and Game Log share the same catalog-backed filter controls, date bounds, native date styling and validation. Tab-specific URL prefixes preserve each module's selections. A single catalog read and analytical request are made on a direct Performance selection. Metric, split, rolling and comparison changes reuse the mounted catalog.
- The dashboard has one selectable trend with accessible window values, a comparison table, traditional counts with known-input samples, situational splits, a separate inherited-runner section and expandable denominators. The recent comparison emphasizes supported values; readers can inspect incomplete rates and their coverage in the evidence section.
- The latest historical remediation counts supplied for this package remain dated baseline observations. This work compared bounded live selections. It did not rerun a league-wide completeness census. Public complete-through labels continue to come from the existing filter catalog.

## Changed files

**Private backend**

- `backend/api/pitcher_appearance_ledger.py`
- `backend/services/pitcher_performance_workspace.py`
- `backend/tests/test_pitcher_appearance_ledger.py`

**Application implementation**

- `frontend/src/components/bullpen/AppearanceFilters.jsx`
- `frontend/src/components/bullpen/PitcherDetail.jsx`
- `frontend/src/components/bullpen/PitcherGameLog.jsx`
- `frontend/src/components/bullpen/PitcherOverview.jsx`
- `frontend/src/components/bullpen/PitcherPerformanceTab.jsx`
- `frontend/src/utils/api.js`
- `frontend/tests/browser/pitcherProfile.spec.mjs`
- `frontend/tests/browser/pitcherPerformance.spec.mjs`
- `frontend/tests/browser/pp05-fixtures/blackburn-postseason.json`
- `frontend/tests/browser/pp05-fixtures/chavez-2024.json`
- `frontend/tests/browser/pp05-fixtures/days14.json`

**Review package** in this directory: IMPLEMENTATION_REPORT.md, PERFORMANCE_API.md, CALCULATIONS_AND_COVERAGE.md, VERIFICATION.md, desktop.png, mobile.png and offseason-blackburn.png.

## Reference record

The implementation follows the Performance mockup's filter, comparison, traditional-stat, trend, split and inherited-runner sections. Qualification takes precedence over illustrative values and advanced-stat badges. The planning assessment, capability matrix (PF rows), gap register and blueprint distinguish the individual relief contract from private calculations and Team Board-only measures. The December 9 workbook includes game-log strikeouts, earned runs and outs inventory identities. Later historical remediation and coverage receipts qualify bounded ledger selections. Founder Field Guide date, workload and role distinctions remain in the persistent shell.

Implementation authorities inspected include the PP-02 ledger population and evidence readers, PP-03 catalog and workload context, PP-04 Game Log contract and closeout, `services/pitcher_performance.py`, `services/team_performance_evidence.py`, `sync_v3/performance.py` and the Team Board-only registered metrics. The published profile route and bounded ledger reads supplied production comparisons. [API and filters](PERFORMANCE_API.md) · [Statistical definitions, metric decisions and split coverage](CALCULATIONS_AND_COVERAGE.md) · [Verification and screenshots](VERIFICATION.md)
