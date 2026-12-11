# Savant matcher production verification

The API is live at `79a44daf6b4875cc6b9602f4d898303a841da0ab` (Render deployment `dep-dcdspdl9fdbs73ap9sag`). The scheduled writer remains at `300e846642b5644a133bfd904ce3caf7d74247fc`. The frontend last confirmed at `37c55398b55121c2f90c01f1d54d27d997d72042` required no release. The private change updated the existing historical matcher and its regression tests. [Measurement and source contract](MATCHER.md)

All 34 focused tests passed with PostgreSQL. Both hosted runs passed all nine checks. Direct and shifted ordinals share the same independent participant, order, call and outcome checks. The retained-data controls include altered calls, owners, pitch types and velocities. A fabricated 120.0 mph failed the speed agreement check. The independently identified pitch remained eligible for other qualified fields. [Negative controls](negative-controls.json) · [PostgreSQL tests](local-postgres-tests.txt) · [Review CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48754927714) · [Release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48758606403)

| Retained date | Official thrown pitches matched | Agreed pitch classifications | Agreed release speeds |
|---|---:|---:|---:|
| 2024-04-04 | 1,872 | 1,872 | 1,872 |
| 2024-06-17 | 2,719 | 2,719 | 2,719 |
| 2025-03-28 | 2,510 | 2,510 | 2,510 |
| 2026-03-27 | 2,246 | 2,246 | 2,245 |
| **Four affected dates** | **9,347** | **9,347** | **9,346** |
| **All nine distinct retained dates inspected** | **16,346** | **16,315** | **16,345** |

The four dates contained 28 automatic calls outside the thrown-pitch totals. All nine dates passed independent retained-source comparison and repeat production replay. Replays returned their existing receipt IDs. Six prior positive daily receipts have traceable successors. Game 776923 accounted for all 31 classification differences in the older reviews. Its July 31, 2025 receipt 102419 supersedes 102130. The retained evidence establishes a provider disagreement for those pitches. It does not establish which classification was corrected. For game 824946, PA 53, pitch 3, the observed 83.6 and 83.5 mph remain separately attributable. Neither this difference nor the negative control earned a cross-provider velocity claim. The archived official measurements remain available through Game Log. [Exceptions](conflict-observations.json) · [Supersession](supersession.json) · [Independent production readback](receipt-readback.txt)

Verification used zero new provider requests. Thirty-six live Game Log requests covered one representative appearance on each date. The official pitch, batter and appearance population censuses matched the pre-release census. The 63,511 Phase 1 signatures, account and historical-publication checks matched. The original signed recovery proof verified through tip 5881. Security checks found zero residual checkpoint grants, temporary policies, acquisition leases or projection starts without a completion. Render recorded a successful ordinary scheduled execution at 10:17:13 UTC, event evt-dcdsraeq1p3s7391nnlg. Movement restrictions remain in effect. [Game Log results](game-log.json) · [Population](population.json) · [Integrity](post-integrity.txt) · [Security](post-security.txt) · [Recovery](post-recovery.txt)

## Campaign resumption and financial stop

Two further checkpoints verified all 19 official games. Independent reads confirmed 5,260 official thrown pitches and 1,397 plate appearances, including participants outside the profile population. The qualified profile gained 141 appearances and 4,867 pitches. All 76 new Game Log requests succeeded. Measured response times ranged from 96.7 to 283.0 ms.

| Represented date | Games | Official thrown | Qualified profile pitches | PBP / box / daily requests | Provider wire / decoded |
|---|---:|---:|---:|---:|---:|
| 2024-08-05 | 9 | 2,575 | 2,451 | 9 / 8 / 1 | 2.87 / 8.21 MB |
| 2024-08-19 | 10 | 2,685 | 2,416 | 10 / 9 / 1 | 2.99 / 8.62 MB |

On August 5, 2,572 of 2,575 classifications agreed. All 2,575 speeds agreed. On August 19, game 746351, PA 61, the official AB call identifies an automatic strike for a batter timeout. Savant records an automatic strike at ordinal 3. The original matcher withheld the date because it had no mapping for this call. The ten independently qualified official games were retained. The targeted mapping compares both the precise official description and the Savant outcome. A read-only replay then confirmed all 2,685 thrown-pitch identities, classifications and speeds and excluded seven automatic calls. [Source comparison](batter-timeout-observation.json) · [August 5 field coverage](2024-08-05-reviews.json) · [Checkpoint measurements](resumption-results.json)

The campaign now has six checkpoints covering 51 games. It has consumed 51 PBP, 44 conditional boxscore and six daily scopes, with zero repeated provider requests. Seven boxes came from retained evidence. The 15,900 remaining manifest scopes consist of 8,283 PBP, 6,825 conditional boxes and 792 daily captures. Qualified Game Log pitch coverage is 157,371 pitches in 4,779 appearances across 540 games. The original frozen campaign baseline was 143,820 pitches in 4,387 appearances across 489 games. [Acquisition register](../ACQUISITION_STATUS.json) · [Season and field census](2024-08-19/population.json)

The two dispatches used a $9.92 shared-organization stress forecast. They observed 218.645 GB used of the 250 GB uncached allowance, 15.69 GB physical disk free and the published $0.09/GB overage price. At the second checkpoint, routine acquisition, projection and independent readback had received 44.43 MB over database sockets across 19 games. Diagnosing and independently verifying the unexpected call raised that sample to 61.32 MB. Extrapolating the routine reads gives 19.37 GB remaining. Repeating the observed exception mix gives 26.73 GB. Under the existing five-day 118.56 GB shared demand reserve and 1 GB next-checkpoint margin, the two estimates give $9.68 and $10.34 respectively. The latter exceeds the $10 authorization. Two dates provide a limited sample, and shared traffic cannot be attributed precisely. The organization meter was still within its included quota. An incremental campaign charge is unmeasured. [Forecast inputs and arithmetic](forecast.json) · [Process socket counters](../db-network.ndjson) · [Supabase egress pricing](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

The closing dashboard refresh showed 218.868 GB used and 31.132 GB included egress remaining. Applying the same two projections gives **$9.70 for routine processing and $10.36 for the observed exception mix**. The conservative case remains above the authorization.

Bulk acquisition is paused before another checkpoint. Retained receipts and the frozen manifest preserve the resumption point. A refreshed forecast within the existing ceiling, including ordinary demand to renewal and next-checkpoint headroom, allows dispatch to resume.

## Final production verification

Revision `2935212e76d38bbf4291cbf22a2ee1da80d9872d` deployed as `dep-dcdtjhrncjis73dokuug` with the retained batter-timeout mapping. All 25 focused tests passed locally. Both hosted runs passed all nine checks each. August 19 qualified on production receipt 102452. Repeat execution returned the same receipt. All six campaign Savant dates now have complete-date pitch-identity reconciliation. Cross-provider measurement exceptions remain explicit. Eight additional public API responses verified the August 19 slate and the original March speed disagreement after the final deployment. [Review CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48763984979) · [Release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48766819965) · [Production receipt](production-2024-08-19.json) · [Public API verification](game-log-timeout.json)

All 63,511 Phase 1 signatures still match. The signed recovery proof, protected grants, writer locks, account records and immutable-publication checks passed after final replay. [Final signatures](final-signature.txt) · [Recovery](final-recovery.txt) · [Security](final-security.txt) · [Account and publication checks](final-integrity.txt)
