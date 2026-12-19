# Data & Trust production certification

**PASS** for the [production Data & Trust page](https://baseballos.app/trust). Its current publication, calendar, processing and historical evidence have separate status and date authorities.

## Release

| Record | Revision | Deployment |
| --- | --- | --- |
| Staged and deployed frontend | `d0b07d09aa89abb00cc1edcb4bdc376ab406e077` | Vercel `dpl_GK3DKnPLaKXykkENyv4LQjWuAG6c` |
| Certified public implementation mirror | `72b9af1cb7cd625e3c5f2f152fbd18e82c21b34b` | [Public CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/50448168208) |
| Existing production reader | `67260234b70f0209f55b45437262867a776a6ec4` | Render `dep-dcij5jmgekts73f7mvk0` |
| Previous frontend and rollback target | `4e30135d9ab5f460eea243c09ae6968763afff4c` | Vercel `dpl_6CyzoVtgf1oyTQ6bNf6GYQ361SXn` |

Production promotion moved the alias to the exact deployment certified in staging. The deployed code changes are confined to the frontend. Database access for this audit was read-only. Rollback uses the existing Vercel promotion operation with the previous deployment ID. See [release gates](release-gates.json), [production deployment](production-deployment.json) and [private CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50448164044).

## Baseline and corrections

| Before | Root cause | Verified result |
| --- | --- | --- |
| “NO DATA LOADED” and “No completed MLB games are loaded yet” appeared beside a historical research link. | The current trust projection correctly refused an expired dashboard snapshot. Its represented date was null. The Trust component reused generic board copy that interpreted the missing publication date as an empty baseball database. The production projection lacked the optional historical-workload field required by the page’s special case. | The page reports an unavailable current edition separately from accessible dated team editions. It verifies an archive response and its source-revision-bearing edition link. A dated inventory remains inspectable if the archive service fails. |
| “DATA STATUS: DATA UNAVAILABLE” and “Data through: Unavailable.” | The shared sync strip gave the refused publication’s null freshness precedence over independent game evidence. | The most recent verified competitive game is October 28, 2026. Both the read-only reconciliation and MLB’s final-game listing identified that date. |
| The 30-day workload safety cutoff was displayed as a freshness failure. | The current-publication selector checks whether old workload can support a current availability label. The sync response also carries a 14/30-calendar-day degradation message. Neither age test establishes whether new eligible MLB finals were missed. | MLB’s season response puts December 19 in the offseason. The official schedule, the checked date, workload date, final-game count and complete processing record agree for October 28. The page names this the latest completed slate. It makes no league-wide historical completeness claim. |
| A completed no-change run was displayed as the last data update. Check and update timestamps omitted the date. | Sync status records both the start and completion of successful runs, including runs with no new logs. The strip used successful completion as a write clock. | Separate ET timestamps report the public system check, a verified research-data write and a successful dashboard publication. The latter can be newer than the represented game. A later successful sync with confirmed new pitching lines can advance the write clock. |
| Stored usage rates were shown without verifying their underlying cohorts. | The stored November analysis reflects mutable game-log inputs. Recomputing on current inputs changed the original samples. The implementation checks for observed next-day relief, but the records do not prove every absence. | Both historical analyses remain inspectable as comparisons of original and independently reconstructed counts. Season-wide appearance rates and the unsupported comparison claim are withheld. |

Baseline evidence includes the [mobile capture](before-390.png), [desktop capture](before-1440.png), [rendered text](before-390.txt), [trust projection](baseline-trust.json), and [public sync response](baseline-sync.json). See [certified production text](production-390.txt) and [browser results](production-trust.json).

## Authority and coverage

The public sync endpoint reads durable sync runs for accountable public jobs. Its check clock reports the public sync attempt. It does not enumerate every internal club review. Source scheduling, finality checks and writer publication gates remain governed by their existing owners. A no-change cycle can succeed. Publication eligibility still requires the snapshot reader’s existing validation, including its age gate. Calendar context alone never authorizes a current workload label. The UI independently reads MLB season/schedule evidence, the existing guarded trust projection, public sync status and an actual team archive.

The read-only coverage inventory matched ingestion receipts and processed-game markers to retained MLB final-game identities. A separate inquiry compared all four archived calendars against fresh MLB schedules and independently joined the marker and ingestion identities. All official IDs, dates and competitions matched. The fractions below describe this particular proof, not the total number of games on which BaseballOS holds any record.

| Season | Games with matching processing evidence | MLB competitive finals |
| --- | ---: | ---: |
| 2023 | 12 | 2,471 |
| 2024 | 116 | 2,472 |
| 2025 | 302 | 2,477 |
| 2026 | 1,523 | 2,469 |

The dated inventory separately reports 10,589 complete team-game splits, 44,003 source-versioned relief lines with resolved club attribution, 8,750 games with current source-versioned pitch records, 28,423 dated pitcher records with observed active-roster status, 672 dated transaction records linked to observations, and 10,174 retained published or superseded editions. An independent grouped query reproduced all six counts and twelve date endpoints. See the [query](domains.sql) and [results](domains.txt). Each measure has its own unit and first/last qualifying date. Pitch coverage does not establish a measurement on every pitch, and dated roster observations do not establish continuous membership. [Coverage inventory](https://baseballos.app/trust-evidence/coverage.json) · [Independent calendar comparison](independent-calendars.json)

## Next-day usage validation

The published computation was recorded on November 26, 2026 at 2:42 p.m. ET. The replay separately enumerated outcome dates, reconstructed the prior 45-day role and 14-day workload windows using the governed classifiers, excluded same-day starts, and counted days with a recorded relief appearance. A second run of the owner’s season computation agreed with every independently reconstructed raw-tier count. The two most restricted internal tiers are pooled by summing their counts before comparing the public Unavailable label.

The public review gives the observation periods, computation dates, numerator and pitcher-day denominator for every label and season. The 2025 observation period runs March 19 through September 28. The 2026 period runs March 26 through September 27. Neither full-window analysis reproduced the original cohort. Even the preliminary coverage requirement, a completed ingestion record for every listed regular-season final in the outcome/lookback period, left zero fully evidenced observation dates in either season. The historical samples cannot support a certified season-wide rate. They also cannot establish intent, health, causal effects, or future appearances. [Original public analysis at baseline](stored-usage.json) · [Independent replay](independent-usage.json) · [Owner replay](owner-replay.json) · [Public comparison](https://baseballos.app/trust-evidence/usage-review.json)

## Verification

| Repository | Hosted jobs | Frontend tests | Browser tests |
| --- | ---: | ---: | --- |
| Public | 9/9 | 1351/1351 | 148 first-pass, 0 passed on retry |
| Private | 9/9 | 1357/1357 | 148 first-pass, 0 passed on retry |


- Hosted CI required all nine jobs in each repository, including four PostgreSQL shards, collection accounting, migration verification, dependency audit, frontend tests and browser tests. Exact results are in [hosted CI evidence](ci-results.json).
- Regression coverage included competitive play, offseason, the scheduled postseason endpoint, off-days, explicit interruption/labor evidence, prior unresolved games, recent and overdue finals, partial and failed processing, unknown and empty states, a failed publication stage, conflicting dates or denominators, zero-write runs, metadata outages, and Eastern time boundaries.
- Browser certification exercised regular delivery at 390 × 844 and 1440 × 1000, read the canonical, checked native supporting links, and tested for overflow. Axe found zero WCAG 2.0/2.1 A/AA violations at both widths. Browser-isolated failure controls delayed the publication response and failed four live dependencies; the dated evidence remained accessible. Production services and data were untouched by the simulations. [Mobile](production-390.png) · [Desktop](production-1440.png) · [Staging](staging-trust.json)
- Both staging and production reconciled all 717 sitemap URLs against the independently qualified inventory. The HTTP/browser census covered canonical destinations, metadata, structured data, discovery and 13 negative controls. Historical checks covered 90 edition references, 30 team aliases, 93 excluded identities and 12 routing controls. All 10,174 immutable publication files also matched the baseline source tree and built assets byte-for-byte. [Staged census](staging-census.json.gz) · [Production census](production-census.json.gz) · [Production delivery](production-delivery.json.gz) · [Integrity comparison](integrity.json)
- Media & Press, native PDF viewers, downloads, checksums and PDF-specific indexing headers passed in both environments. [Production media checks](production-media.json)
- An earlier preview returned HTTP 503 for the nonexistent-pitcher control. It was not promoted. The full final-stage and production runs include that control and require HTTP 404. A connection timeout before any HTTP response during delivery verification was retried; response statuses and assertion failures were not retried by that transport wrapper.
- Protected staging browser checks rendered the staged files under the public origin to preserve the reader’s origin policy. Raw HTTP probes went directly to the protected deployment. Production browser checks used the actual public hostname. The dated inventory is an evidence review, not a continuously updated inventory of every database table. Live status and dated coverage have separate timestamps.

## Reproduction

Use the exact deployed source revision for the governed calendar files and classifier implementations. The audit scripts in its `docs/audits/2026-12-19-trust` directory accept a read-only `DATABASE_URL`. Run `coverage.py` for the dated inventory, and `replay_usage.py` for the independent pitcher-day counts. For the coverage-window check, export the result of the following read-only query as one game ID per line.

```sql
SELECT mlb_game_pk
FROM game_ingestion_work_items
WHERE status = 'completed' AND finality_state = 'final' AND game_type = 'R'
```

Run `compare_usage.py stored-usage.json independent-usage.json completed-pks.txt` from that audit directory. Mutable source data can produce later corrections; compare the computation and observation timestamps before interpreting a difference.

From the deployed frontend directory, use the repository’s locked npm dependencies and run `node /path/to/verify-trust.cjs https://baseballos.app /tmp/baseballos-trust-browser`. The public SEO package contains `reconcile.py` and `verify-delivery.py`. The full browser census uses `node scripts/certify-public-search.mjs https://baseballos.app /tmp/census.json /tmp/independent-inventory.json`.
