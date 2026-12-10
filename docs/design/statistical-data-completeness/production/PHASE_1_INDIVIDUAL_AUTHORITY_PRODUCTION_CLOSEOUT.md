# Phase 1 production closeout

The individual Performance API now recognizes current, accepted regular-season pitcher game logs as statistical evidence. Across 62,691 qualified regular appearances, the seven component rates each gained 47,086 covered inputs, rising from 15,603 to 62,689. WHIP retained its original coverage. The existing full-game, team, publication and postseason rules continue to govern their own consumers.

## Release and verification

The API runs private commit `a608840a7ea9d9e3f307602bc1394ad7bd3b46d4` on Render deployment `dep-dcdfsurncjis73805vjg`. The scheduled writer remains `300e846642b5644a133bfd904ce3caf7d74247fc`. This release promoted the API only. The Vercel frontend remained at `522a11d0b5e29a44d0ee71a678c71e226aacaf8e`.

All nine candidate jobs passed on the rerun of the existing workflow. A fast-forward activated the same SHA on the release branch. Its automatically triggered checks passed before API deployment. [Candidate checks](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48615402956) · [Release checks](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48624605198)

The approved projection installed four private functions and two source-change triggers transactionally under the established exclusive writer lock. It filled existing versioned source storage for 2,348 regular pitcher-seasons and 1,938 retained game boxes. The 4,286 projected source fingerprints matched the verified rehearsal. Repeating the refresh produced zero additional observations. The projected JSON totaled 30,126,040 logical bytes and 3,866,167 stored column bytes, excluding table and index overhead. The first and last observation creation timestamps spanned 28.74 seconds. These measurements do not quantify billed egress. Baseline and committed relation grants and row-security policies matched. Function execution stayed restricted to the owner. The API has no access to private source tables. Anonymous and authenticated public roles have no access to the evidence catalog.

The read-only population census matched game identity, date, role, club, stored field values and checkpoint revisions for all 63,511 qualified appearances across 1,101 pitchers. Ordinary synchronization also projected 16 additional empty season scopes for pitchers with no qualified appearance in that season. They added zero statistical inputs. The source and population fingerprints matched the complete replay and were checked again after deployment. This establishes full-population coverage without issuing an HTTP request per pitcher-season. The seven sampled Performance responses ranged from 4,057 to 10,165 decoded bytes and 209 to 998 ms of client-observed response time. These samples are not a latency benchmark. The reads checked positive, incomplete and conflicting cases. A superseded selection returned HTTP 409 and a repeated current selection remained stable.

## Fundamental field coverage

Counts represent appearances with known statistical values or qualified rate inputs. Counting-stat visibility and pooled rate qualification can differ. A pooled rate requires all selected inputs and a positive denominator. A missing decision is unknown. Separate intentional walks lack a public contract. Inherited pairs apply to 48,128 eligible regular relief appearances. The inherited-runner method has no eligible postseason scope.

| Statistic or component | Regular season | Postseason |
|---|---:|---:|
| Qualified appearances | 62,691 | 820 |
| Known starter/relief flag | 62,691 | 820 |
| Recorded outs and innings | 62,691 | 820 |
| Pitches | 62,691 | 820 |
| Batters faced | 62,689 | 820 |
| Hits | 62,691 | 820 |
| Runs | 26,857 | 297 |
| Earned runs as an official count | 62,690 | 281 |
| Home runs | 62,690 | 121 |
| Walks | 62,691 | 820 |
| Separate intentional walks | 0 | 0 |
| Hit batters | 62,689 | 820 |
| Strikeouts | 62,690 | 560 |
| Wild pitches | 62,689 | 820 |
| Positive save decision | 3,886 | 52 |
| Positive hold decision | 8,143 | 101 |
| Positive blown-save decision | 2,179 | 27 |
| Inputs for ERA, K/9, BB/9, HR/9, K%, BB%, K−BB% (each) | 62,689 | 0 |
| WHIP inputs | 62,691 | 820 |
| Inherited / scored pair | 48,126 | 0 |

Among 2,348 recorded regular pitcher-seasons, 2,345 have a defined ERA and each per-nine rate, 2,346 have defined BF-based percentages, and 2,347 have a defined WHIP. Among the 2,263 verified complete regular pitcher-seasons, the corresponding counts are 2,260, 2,261 and 2,262. Inherited percentages are defined in 1,480 recorded regular pitcher-seasons versus 108 under the previous contract. WHIP is defined in 224 of 225 recorded postseason scopes. A defined rate for a partial or unverified sample does not change its season label.

## Public examples and residual evidence

Jesse Chavez’s 2024 Atlanta relief selection returned 3.13 ERA (22 ER, 190 outs, 46 appearances) and 1.25 WHIP. His last five returned 1.17 ERA (1 ER, 23 outs) and 0.78 WHIP. The live season and recent responses matched all eight independently reconciled rates. The Cleveland selection retained 3.28 ERA and 30.77% inherited runners scored. Blackburn’s four postseason appearances retained 0.33 WHIP and a withheld ERA.

Of the former 26 unsupported regular appearances, 22 qualified from the two admitted archives alone and two more agreed with retained boxscores. Games 746731 and 823044 each have a one-pitch canonical/source disagreement and still withhold the affected rates. Their recorded pitching lines were preserved. The 31-game pilot remains part of the deferred 6,827-box inventory. The release initiated zero provider requests.

Two ordinary scheduled writer runs completed successfully after installation of the projection. After deployment the ordinary writer authority and signed recovery pin passed independent read-only checks. Account, follow, subscriber and immutable-publication checksums matched. Edition 5877 passed its committed proof along its 25-edition chain to root 5849 and the retained recovery workload reconciled. No failover, provider acquisition, writer deployment, billing change or subsequent phase was performed. [Detailed release evidence](INDIVIDUAL_AUTHORITY_PRODUCTION_VERIFICATION.json) · [Statistical contract](../../pitcher-profile/pp-05/CALCULATIONS_AND_COVERAGE.md)
