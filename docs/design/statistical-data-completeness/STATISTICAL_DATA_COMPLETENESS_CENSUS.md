# Statistical evidence census

The current PP-02 selector returned **63,511 qualified competitive pitcher/game identities**, across **8,823 games and 1,101 pitchers**. There were 62,691 regular-season and 820 postseason appearances. Every identity matched a retained season-log split on pitcher, game, baseball date, competition, starting status and historical club. The live PP-05 analytical reader found zero matching performance-line receipts. Public WHIP nevertheless had all its required recorded components.

## Production authority and scope

| Authority | Independent observation |
|---|---|
| Vercel baseballos.app | READY, `522a11d0b5e29a44d0ee71a678c71e226aacaf8e` |
| Render private API | Live deployment `dep-dcdd9te1egvs73bi0b20`, `010e5ce52df1b98f1ef40d55b4f77e3b2d639fe2` |
| Scheduled writer | Live deployment `dep-dcbkdiuk1f9s738nib5g`, `300e846642b5644a133bfd904ce3caf7d74247fc` |

The census used the deployed backend's `pitcher_appearance_population.sql` under the production V3 search path. The reader ran a repeatable-read, read-only transaction in batches of 32 pitcher IDs, selecting identities, field scalars and matched lines. It did not export raw game bodies. Further read-only transactions measured pitch, authority and source catalogs. The tables are a dated review, not a single immutable cross-domain publication. An execution preflight must recheck pinned evidence.

Season-log request identity was MLBAM ID, season, official game type, pitching game logs, MLB sport and the existing 1,000-split limit. Newest production receipt metadata selected the body, with a digest-verified local retained copy. All source bodies needed for the scoped season and box comparison resolved locally. Legacy raw boxscore subjects added zero missing game identities. The archive index labels provider era separately from the date of collection. Original provider availability for a game outside retained holdings remains unknown until a future authorized request.

The accepted 2,263/2,348 regular-season coverage receipts and played-round, whole-postseason and combined findings remain separate historical audits. The current matched set contains 2,348 recorded regular scopes and 407 played postseason-round scopes. No season receipt was regenerated. Current team, roster membership and publication date did not enter the historical selection.

## Fundamentals

| Field | Eligible | Retained explicit | Stored | Public now | Public after rehearsal | Unknown now | Affected games | Affected pitchers |
|---|---|---|---|---|---|---|---|---|
| batters_faced | 63511 | 63511 | 26877 | 26877 | 63509 | 36634 | 5276 | 738 |
| blown_save | 63511 | 63511 | 63511 | 2206 | 2206 | 61305 | 8806 | 1101 |
| earned_runs | 63511 | 63511 | 63511 | 25584 | 34619 | 37927 | 8527 | 1041 |
| games_started | 63511 | 63511 | 63511 | 63511 | 63511 | 0 | 0 | 0 |
| hit_batters | 63511 | 63511 | 25394 | 25394 | 63509 | 38117 | 5405 | 780 |
| hits | 63511 | 63511 | 63511 | 63511 | 63511 | 0 | 0 | 0 |
| hold | 63511 | 63511 | 63511 | 8244 | 8244 | 55267 | 8735 | 1100 |
| home_runs | 63511 | 63511 | 63511 | 13099 | 25316 | 50412 | 8684 | 1085 |
| inherited_runners | 48128 | 48128 | 20997 | 0 | 12013 | 48128 | 8617 | 984 |
| inherited_runners_scored | 48128 | 48128 | 20997 | 0 | 12013 | 48128 | 8617 | 984 |
| intentional_walks | 63511 | 63511 | 0 | 0 | 0 | 63511 | 8823 | 1101 |
| outs | 63511 | 63511 | 63511 | 63511 | 63511 | 0 | 0 | 0 |
| pitches | 63511 | 63511 | 63511 | 63511 | 63511 | 0 | 0 | 0 |
| runs | 63511 | 63511 | 63511 | 27154 | 27154 | 36357 | 8489 | 1037 |
| save | 63511 | 63511 | 63511 | 3938 | 3938 | 59573 | 8765 | 1100 |
| strikeouts | 63511 | 63511 | 63511 | 47715 | 51634 | 15796 | 6995 | 939 |
| walks | 63511 | 63511 | 63511 | 63511 | 63511 | 0 | 0 | 0 |
| wild_pitches | 63511 | 63511 | 25394 | 25394 | 63509 | 38117 | 5405 | 780 |

Innings coverage equals outs coverage. The backend sums integer outs, then renders innings in baseball notation. IR and IRS use the 48,128 **regular-season relief** appearances required by PP-05. The 0 in their public column measures qualified performance evidence. A null stored IR count is distinct from an explicit zero; inherited zero runners supports counts but no scored/stranded percentage.

[Season and competition field counts](evidence/fields.csv) include known zeroes at each layer, public unknowns, affected games and pitchers, persisted disagreements, boxscore/season-log comparisons and matched receipt counts. For example, the ledger holds all 63,511 ER integers, including 37,927 zeros. It exposes 25,584 positive ER lines. Its current receipt rule cannot qualify the remaining zeros. Raw coverage counts have a different meaning for decisions. Official integer decisions exist in the season logs, while legacy booleans can contain defaults. Three blown-save values, eight holds, one save and two pitch counts differ from the matched raw value; these are field observations, not necessarily 14 different games. The plan preserves these discrepancies for review.

In the rate rows of the CSV, “public_known” counts component-qualified appearances. Pooled rate eligibility also requires a positive **pooled** denominator. For WHIP there are 63,511 component-complete rows, 62,953 defined individual-outing rates and 15,038 known zero outing rates. The remaining 558 have zero recorded outs. [Defined-rate denominators](evidence/defined-rates.csv)

## Metric-specific qualification

| Season | Regular appearances | ERA component coverage now | After retained replay |
|---|---|---|---|
| 2023 | 3165 | 0 | 102 |
| 2024 | 18478 | 0 | 1044 |
| 2025 | 20257 | 0 | 2640 |
| 2026 | 20791 | 0 | 11817 |

All 820 postseason outings remain outside the regular-game performance receipt rule. WHIP, recorded counting stats and eligible historical lines remain available independently. PP-05 calculates seven receipt-dependent rates from pooled components and requires agreement on every necessary selected line. Source coverage and pitcher-season appearance completeness cannot substitute for that agreement. The new rehearsal produces 236 regular pitcher-season samples with ERA-qualified components on **every recorded outing** out of 2,348 represented scopes. That count makes no new season-end completeness claim.

## Pitch-level and advanced dependencies

Of 2,156,227 official pitches, 136,185 reconcile to bounded PP-04 pitch detail. Component measurements use their own denominators. Raw official season logs already carry opponent AB, total bases, doubles, triples and sacrifice flies on all 63,511 matched lines. Qualification and delivery still need work before opponent metrics can use these fields. No live Savant detail fetch scopes were found in the production candidate catalog. [Historical tracking](HISTORICAL_PITCH_TRACKING_READINESS.md) · [Advanced inputs](evidence/advanced-inputs.csv) · [Advanced readiness](ADVANCED_PERFORMANCE_METRIC_READINESS.csv)

## Evidence sources and interpretation

The December 9 workbook's 488 original asset IDs describe 484 logical assets. The CSV maps existing IDs to individual evidence scopes. A capability, field, stage or season row is not a new canonical asset. The private field and component registers and NP-01 registry supply dated implementation, correction and sync qualifications. The public and private repo inspections also used the Founder Field Guide, canonical Constitution and platform standard, pitcher capability assessment/matrix/gap register/blueprint, PP-02 population contract, PP-03 workload and filter definitions, PP-04 game-detail gates, PP-05 production closeout and deferred ER register, and the historical receipts and repair preimages.

Gap codes follow the assignment. A indicates missing original evidence in the inspected holdings, B retained but unextracted, C unpersisted, D unreconciled, E unconsumed, F absent calculation, G calibration/reference, H verification, and I an unsupported use. “None” is scoped to the named field. A blank source count or “not separately counted” is unmeasured, never a confirmed zero. Field presence alone confers no new publication rights. [Lifecycle matrix](STATISTICAL_FIELD_COVERAGE_MATRIX.csv)

The production selector snapshot finished December 10, 2026 at 17:08 UTC. Retention, deployment and grant inspections were separate bounded reads. Frozen source hashes and preimages in the private manifests guard against changes between those observations and a future execution.

For advanced metrics the reference inventory distinguishes a documented statistical definition, a retained provider observation and an approved BaseballOS delivery method. The review found no grant for a new external reference integration. Confirm applicable public-use terms before proposing redistribution of data or derived provider outputs. [MLB terms](https://www.mlb.com/official-information/terms-of-use) · [Official Statcast field definitions](https://baseballsavant.mlb.com/csv-docs) · [Seasonal calibration and weights](https://www.fangraphs.com/guts.aspx?type=cn)
