# Postseason fundamental statistical authority

**Ready for release review.** Retained official round logs support every required component of ERA, HR/9, K/9, BB/9, K%, BB% and K−BB% for all 820 qualified postseason appearances. They also support paired inherited-runner outcomes on all 681 relief appearances. The candidate requires zero provider requests. Production continues to use the regular-season-only individual authority.

## Population and evidence

The measured population comprised 188 pitchers in 110 official games from October 1, 2024 through October 28, 2026. Read-only production checks matched the PP-02 inputs and checkpoint revisions against the retained snapshot. The audit revalidated each official player-round game log against its accepted acquisition status, digest and corresponding pitcher-season-round coverage receipt. All 407 source and stored appearance manifest fingerprints matched, including the final target identity/date, game order, appearance count and games-started flags. Each played-round request had one cataloged fetch, with no superseded or refused played-round source in this census.

| Official round | Verified pitcher-season-round targets | Appearances in 2024 / 2025 / 2026 | All appearances | Eligible relief | Inherited / scored |
|---|---:|---:|---:|---:|---:|
| Wild Card (F) | 119 | 22 / 49 / 84 | 155 | 126 | 80 / 21 |
| Division Series (D) | 151 | 109 / 53 / 162 | 324 | 269 | 179 / 37 |
| League Championship (L) | 84 | 74 / 25 / 104 | 203 | 169 | 99 / 31 |
| World Series (W) | 53 | 55 / 27 / 56 | 138 | 117 | 71 / 21 |
| Total | 407 | 260 / 154 / 406 | 820 | 681 | 429 / 110 |

All 820 source splits matched MLB pitcher, game, official date, competition round, MLB sport, historical club and starter/relief role. Each contained an explicit pitching line for one appearance. The comparable canonical counts matched. Existing boxes independently corroborated 544 lines across 52 games, including the credited pitching side and role. The other 58 games require no new box for these individual statistics. The individual witness establishes only the selected pitcher’s counts.

## Field coverage

| Measure | Production-qualified appearances | Isolated candidate |
|---|---:|---:|
| Inputs for each of ERA, HR/9, K/9, BB/9, K%, BB% and K−BB% | 0 / 820 | 820 / 820 |
| WHIP inputs | 820 / 820 | 820 / 820 |
| Traditional ER / HR / K counts | 281 / 121 / 560 of 820 | 820 / 820 / 820 of 820 |
| Paired inherited / inherited scored counts | 0 / 681 relief | 681 / 681 relief |

All 820 had recorded outs, pitches, BF, hits, walks, hit batters, wild pitches and starting flags. The seven-rate gap came from the individual reader accepting only regular-season source scopes. For instance, the round logs explicitly report 539 zero ER values. Those zeros qualify when the canonical line agrees. Fourteen outings had zero outs; those outings contribute their known components to a pool.

Under the existing traditional-stat display rules, runs remain publicly known on 297 lines; positive saves, holds and blown saves are known on 52, 101 and 27 respectively. The round logs contain separate intentional walks on 820 lines, with 790 explicit zeros, but the public ledger has no separate persisted IBB count. These restrictions do not require boxscore acquisition. The CSV distinguishes explicit source values, stored values, known zeros, conflicts and public usability for every field and round. [Field coverage matrix](POSTSEASON_FIELD_COVERAGE.csv)

## Implementation and integrity

Private backend implementation: `f256a810f68eed267bae723714ecbb28653648db`. Application implementation: `7cfe290a0f7f0a7b64c828f67afc635919ff782f`. Both use branch `codex/postseason-stat-authority`.

The existing projection recognizes the exact official pitching game-log request with gameType F, D, L or W in addition to R. Its postseason key includes MLBAM ID, year and exact round. The API reads only the rounds represented in its PP-02 selection, alongside the applicable box witnesses, in one bounded source lookup in the existing database snapshot. The split round must match both the request scope and the individual appearance. Each field keeps its existing explicit-value, canonical agreement, contradictory-box and numerical consistency gates. A receipt attesting complete appearance identity was only used to verify the census; field authority requires the actual official line.

Postseason and mixed reads using the new path carry `individual_round_source_v1`. The frontend identifies the selected relief population and preserves compatibility with older responses. Regular-only reads retain the pre-existing subject keys, authority identifier and method. The isolated full-population replay reproduced the two regular-season exclusions at games 746731 and 823044 and the existing regular-season metric counts. No game-completion receipt, team-side reconciliation, immutable publication, statistical formula or season-completeness label was changed.

## Independent arithmetic and aggregate checks

The isolated Flask Performance endpoint was exercised for all 225 recorded postseason pitcher-season selections and their recent windows. Tests separately pooled official split values, converted innings to integer outs, and checked all eight numerators, denominators and rounded values. Outs-based rates were defined in 224 selections. One pitcher had a single zero-out outing in 2026 (MLBAM 676979). BF-based rates were defined in all 225. Inherited percentages were defined in 123 selections; a positive inherited denominator and complete eligible relief pairs are required.

| Recorded selection | App. | ER / outs | ERA | WHIP | K / BB / BF | K% / BB% / K−BB% | K/9 / BB/9 / HR/9 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Paul Blackburn, 2026 postseason | 4 | 0 / 18 | 0.00 | 0.33 | 0 / 1 / 19 | 0.00 / 5.26 / −5.26 | 0.00 / 1.50 / 0.00 |
| Ryan Brasier, 2024 postseason | 8 | 5 / 27 | 5.00 | 1.22 | 7 / 3 / 36 | 19.44 / 8.33 / 11.11 | 7.00 / 3.00 / 4.00 |

Blackburn stranded both inherited runners. His recorded combined 2026 selection pooled 15 ER over 273 outs in 66 outings for a 1.48 ERA, 1.03 WHIP and 11 of 29 inherited runners scored. The production read still returned a withheld postseason ERA, 0.33 WHIP and zero eligible inherited-runner samples. There were zero live projected round subjects at inspection.

For all 225 pitcher-seasons with postseason records, the combined read reconciled to the separately selected competition counts and denominators. Of these, 223 included both regular-season and postseason outings. Combined WHIP was defined on all 225 recorded selections and each newly supported rate on 224. Missing required components in either competition withhold the combined metric. These are statements about the recorded selections, not new declarations of complete career, postseason or combined-season coverage. [Verification data and example API results](POSTSEASON_VERIFICATION.json)

## Release readiness and limits

The isolated PostgreSQL replay used the existing database model and trigger path. A corrected split withheld the affected ER component. A subsequent refusal withheld the affected round, another round stayed qualified, and replaying an older observation did not revive the refused evidence. Repeating the refresh remained idempotent. Endpoint tests checked stale selection rejection, wrong-round input, an incomplete mixed sample and the unchanged PP-02 game-level evidence boundary.

Local results: 213 backend regression tests, 1,337 frontend tests, six Performance browser tests, and a successful frontend production build. Hosted release CI and post-deployment verification remain future release steps.

For an authorized release, recheck the 407 private `played_round_targets.csv` entries against their latest accepted source IDs, digests and manifest fingerprints. Apply only the revised `CREATE OR REPLACE FUNCTION sync_v3_control.refresh_individual_stat_scope(text,jsonb)` definition from the installation script to the already-installed projection. Under the established writer lock, refresh each reviewed pitcher/year/round scope with its existing request parameters. Confirm the current revisions, evidence coverage, idempotency and unchanged ACLs, then validate the API and presentation in release order. Rollback can restore the prior API and refresh-function definition while preserving source lineage. No new source family, role grant, table, subscription, writer build, provider request or infrastructure change is required.
