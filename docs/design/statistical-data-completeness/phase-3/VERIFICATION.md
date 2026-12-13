# Measurement and verification record

## Production readback

Render reported API `c61e5783d642735d806478c0948768c6fe5ad0a4` (dep-dcf2sq40916s739n4nag) and scheduled writer `aa825646130c97968c37dd92319d2961ac57ae84` (dep-dcf1o2fb9u1s739j3rd0). Vercel production deployment dpl_p9HnAbQa5sr5gNaDmt9Fe3G8tHbx reported `4952418ec473caf27db8815a7055afda2a67f698`. The installed recovery operator and the artifact at `ac473ad2b1305aef923fcba4efebaa8327bd87f4` both hashed to `0a6547380bb9e78ec99cb522be39ec4bfa7a223f87f12b36739246d2776529be`.

Fresh PP-02 hashes reconciled all 63,511 appearance preimages across 1,101 pitchers, including stored line counts and checkpoint revisions. The official field census agreed by season and round with Phase 2. Projected rows numbered 1,321,088 across 372 slates, with 1,260,857 matching the selected population. All 40 latest held batter outcomes agreed with the reviewed identities. The current witness comparison against the deployed individual-line implementation returned identical fundamental records for all 63,511 inputs. WHIP components qualified for 63,511, earned-run components for 63,499, and inherited-runner pairs for 48,799. Two later withheld box scopes, games 745519 and 717633, account for 10 appearances beyond the two Phase 1 anchor disagreements. Eight of those additional appearances are relief appearances. No source or existing statistic was repaired in this assignment. [Census and exact exception identities](evidence/census.json)

## Opponent controls

| Selected population | Outings | Opponent AVG |
|---|---:|---:|
| Chavez, Atlanta 2024 regular | 46 | .249 |
| Blackburn, Mets 2025 regular | 7 | .316 |
| Blackburn, Yankees 2025 regular | 8 | .262 |
| Boyd, 2024 postseason | 3 | .175 |
| Blackburn, 2026 competitive | 66 | .188 |

The independent verifier selects the official season/round split by MLB ID and game, pools raw integer components, and compares every implemented count and ratio against the Flask response. For each sample it checks last five, every five-outing BABIP trend point, regular/postseason splits, and null handling for incomplete rows. Blackburn's combined AVG was 60/320 from 59/302 regular plus 1/18 postseason. These samples describe the selected recorded appearances. [Independent results](evidence/independent.json)

Chavez recorded 60 hits, 241 AB, 103 TB, 11 doubles, one triple, ten homers and 38 singles. AVG was 60/241, OBP 80/263, SLG 103/241, OPS .732 and BABIP 50/178. The unrounded OPS components matter: adding the two display values gives .731. HR/BF was 10/264 (3.8%). Estimated strand rate was 53/66 (80.3%). The final five outings returned six hits in 28 AB and nine TB. Direct synthetic controls also distinguish IBB, HBP, CI, SH, missing AB/SF, conflicting TB, known zero, empty samples and a nonpositive denominator.

## Pitch and source correction controls

An independent retained game 775326 control covered 12 pitchers, 313 thrown pitches and four excluded automatic calls. Matched hard hit was 15/43, CSW 106/313, contact 103/164 and chase 64/166. Held batter outcomes have no join into the new contact query. In the isolated clone a real source refusal for Boyd's Savant source 45568 changed the selection identity. All 33 official pitches and official contact measurements survived. Hard hit changed from a known 0/2 to an undefined 0/0. A stale detail request returned HTTP 409. [Pitch control](evidence/control-775326.json) · [Before and after refusal](evidence/pitch-refusal.json)

Refreshing the same individual witness twice preserved its version. Inserting through the actual refusal path withheld the season witness. A successor fetch with the retained digest restored its fields under a distinct revision. A transaction rollback restored the original observation. The two reviewed functions can be replaced while retaining their owners and ACLs. The reviewed migration adds nine scalar keys and writes version two to both artifacts and observations. Private source bodies stay behind the existing boundary.

## Query plans and request measurements

The candidate ran in a local Flask harness against isolated PostgreSQL and, separately, through the production read-only product role. Measurements include client-to-database transit. They are single observations, and the production database still has version-one opponent witnesses. The production-backed timing measures query cost, while the numerical opponent examples come from the version-two isolated replay. These are candidate API timings, not timings of a deployed Phase 3 route.

| Chavez, 46 regular-season outings | SQL statements | Service round trip | Bytes |
|---|---:|---:|---:|
| Performance, isolated v2 | 3 | 184 ms | 11,093 |
| On-demand contact profile, isolated | 2 | 107 ms | 1,010 |
| Performance, production-backed candidate | 3 | 781 ms | 11,184 |
| On-demand contact profile, production-backed candidate | 2 | 889 ms | 1,083 |

The instrumented production SQL plans took 27.7 ms for the appearance population, 3.8 ms for 47 indexed witness lookups, and 729.9 ms for the separate contact aggregate. The latter used the qualified game markers, the pitcher/date event index and 1,044 composite-key projection probes for 1,044 selected pitches. SQL statement counts stayed fixed as the population changed. The production-backed contact sample reported 81 ground balls, 52 fly balls, 49 line drives and six popups, with one unknown among 189 in-play pitches. EV used 188 measurements (87.1 mph), angle used 188 (10.7°), and matched hard hit used 45/125 (36.0%). The isolated replay has fewer historical event bodies. Its mobile and desktop screenshots label the represented sample. [Database plan nodes and loops](evidence/plans.ndjson) · [Production-backed requests](evidence/live-read-bench.json) · [Isolated requests](evidence/isolated-bench.json)

## Regression and interface verification

The backend suites cover the shared ledger, individual performance, Arsenal, Savant qualification and new opponent calculations. Browser runs cover PP-01 through PP-06, shell persistence, historical filters, deferred loads, navigation and the new modules. Dedicated Chromium and WebKit checks use desktop and 390-pixel layouts; expanding the panel makes one aggregate request, and the initial historical Performance view makes zero contact requests. Mobile tables scroll inside their container. The screenshots use the retained isolated responses. [Desktop](evidence/desktop.png) · [Mobile](evidence/mobile.png)

| Executed local check | Result |
|---|---:|
| Relevant backend tests with PostgreSQL and isolated Sync V3 fixtures enabled | 57 passed |
| Frontend unit and rendering suite | 1,337 passed |
| Chromium pitcher-profile and Phase 3 browser suite | 38 passed |
| WebKit Performance and Phase 3 browser suite | 8 passed |
| Vite production build | Passed |
| Isolated SQL rollback and reinstall | Prior allowlist restored, new allowlist reinstalled, owner and ACL identical |

The refused-evidence control used an isolated database. Production received read queries only. The witness refresh was executed on 4,693 retained scopes in the isolated replay; the larger census used matched source digests and bounded reads of the remaining retained scalars. The new version has not been installed across the production population. Whole-season completeness labels remain governed by the existing appearance ledger.
