# Phase 1 production closeout

**Complete.** The Performance tab qualifies all seven component rates for 63,509 of 63,511 recorded competitive appearances. Both missing component sets are documented regular-season conflicts. The postseason gain covers every one of the 820 recorded outings. WHIP retains all 63,511 input sets.

## Coverage from the original census to production

The original column covers both competitions before the retained-evidence repair. Final columns count qualified inputs or publicly known official line values. The appearance denominator is 62,691 regular and 820 postseason. Inherited-runner pairs apply to 48,128 regular and 681 postseason relief outings. A rate still requires a positive denominator and complete inputs across its selected sample.

| Field or component | Original competitive | Final regular | Final postseason |
|---|---:|---:|---:|
| Recorded outs / innings | 63,511 | 62,691 | 820 |
| Pitch count | 63,511 | 62,691 | 820 |
| Starter/relief flag | 63,511 | 62,691 | 820 |
| Batters faced | 26,877 | 62,689 | 820 |
| Hits | 63,511 | 62,691 | 820 |
| Runs | 27,154 | 26,857 | 297 |
| Earned runs | 25,584 | 62,690 | 820 |
| Home runs | 13,099 | 62,690 | 820 |
| Walks | 63,511 | 62,691 | 820 |
| Intentional walks | 0 | 0 | 0 |
| Hit batters | 25,394 | 62,689 | 820 |
| Strikeouts | 47,715 | 62,690 | 820 |
| Wild pitches | 25,394 | 62,689 | 820 |
| Known save decision | 3,938 | 3,886 | 52 |
| Known hold decision | 8,244 | 8,143 | 101 |
| Known blown-save decision | 2,206 | 2,179 | 27 |
| WHIP inputs | 63,511 | 62,691 | 820 |
| ERA, HR/9, K/9, BB/9, K%, BB%, K−BB% inputs, each | 0 | 62,689 | 820 |
| Inherited and scored pairs | 0 | 48,126 | 681 |

The retained repair filled 167,120 nulls across 38,115 original pitching lines: 36,632 batters faced, 38,115 hit batters, 38,115 wild pitches and 27,129 each of inherited runners and inherited runners scored. It restored 212 checkpoints and reconciled 1,583 additional games, qualifying 15,603 regular component sets. Individual regular-season evidence subsequently added 47,086. This release added 820 postseason component sets and 681 paired relief outcomes covering 429 inherited runners and 110 scored. The release used retained data and issued zero provider requests. The conditional 6,827-boxscore inventory, including its 31-game pilot, remains unexecuted. [Retained repair](PHASE_1_RETAINED_PRODUCTION_CLOSEOUT.md) · [Regular-season release](PHASE_1_INDIVIDUAL_AUTHORITY_PRODUCTION_CLOSEOUT.md)

## Pitcher-season availability

| Recorded population | Scopes | Defined ERA and each per-nine | Defined K%, BB%, K−BB% | Defined WHIP | Defined inherited percentages |
|---|---:|---:|---:|---:|---:|
| Regular | 2,348 | 2,345 | 2,346 | 2,347 | 1,480 |
| Postseason | 225 | 224 | 225 | 224 | 123 |
| All competitive | 2,350 | 2,347 | 2,348 | 2,349 | 1,490 |

Of the 2,263 regular pitcher-seasons verified through their recorded target, 2,260 have defined outs-based component rates, 2,261 have BF percentages, and 2,262 have WHIP. The other regular labels are 56 partial and 29 unverified. Postseason authority is round-specific across 119 Wild Card, 151 Division Series, 84 League Championship and 53 World Series targets. The 225 whole-postseason and 765 combined completeness findings retain their audit-only status. Defined metrics describe the selected recorded sample.

## Live Performance checks

| Pitcher and selection | Appearances | ERA | WHIP | K/9 | BB/9 | HR/9 | K% | BB% | K−BB% |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blackburn 2026 regular | 62 | 1.59 | 1.08 | 7.31 | 3.49 | 0.74 | 20.54 | 9.82 | 10.71 |
| Blackburn 2026 postseason | 4 | 0.00 | 0.33 | 0.00 | 1.50 | 0.00 | 0.00 | 5.26 | -5.26 |
| Blackburn 2026 competitive | 66 | 1.48 | 1.03 | 6.82 | 3.36 | 0.69 | 19.44 | 9.58 | 9.86 |
| Brasier 2024 postseason | 8 | 5.00 | 1.22 | 7.00 | 3.00 | 4.00 | 19.44 | 8.33 | 11.11 |
| MLBAM 676979, 2026 postseason | 1 | — | — | — | — | — | 25.00 | 0.00 | 25.00 |
| Chavez 2024 Atlanta regular | 46 | 3.13 | 1.25 | 7.82 | 2.70 | 1.42 | 20.83 | 7.20 | 13.64 |
| Conflict, game 746731 | 1 | — | 3.00 | — | — | — | — | — | — |
| Conflict, game 823044 | 1 | — | 0.00 | — | — | — | — | — | — |

Official split values independently reproduced all eight live baseline and recent rate objects for Blackburn’s postseason and combined selections, Brasier and the zero-out example. Blackburn combined pooled 15 earned runs and 273 outs for 1.48 ERA. His postseason sample stranded both inherited runners. Brasier allowed his one inherited runner to score. Zero outs withheld outs-based rates and preserved BF-based percentages. The two regular conflicts stayed excluded from individual component authority. Traditional runs and pitching decisions retain their existing unknown-value rules. Separate intentional walks have no public persisted count.

## Release and integrity

Render API `f256a810f68eed267bae723714ecbb28653648db` (`dep-dcdhfdqfngtc73erniqg`); Vercel `37c55398b55121c2f90c01f1d54d27d997d72042` (`dpl_7oZAs1NF3naehSipjqg3b2YYj5gq`); scheduled writer `300e846642b5644a133bfd904ce3caf7d74247fc` (`dep-dcbkdiuk1f9s738nib5g`). The private backend was released first. The application promotion carried the byte-identical approved frontend tree from `7cfe290a0f7f0a7b64c828f67afc635919ff782f` (review baseline `525f1b66d59b855e8528a9cd5a9f3a7dfaa5a5a9`) via [PR 1038](https://github.com/NickolisK24/bullpen-intel-engine/pull/1038). Internal historical planning documents stayed on the review branch.

Hosted CI completed all nine jobs on each release ref, including four PostgreSQL shards, collection accounting, the migration check, frontend tests, browser quality and dependency auditing.
- [codex/postseason-stat-authority · push · attempt 1](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48641268659)
- [codex/release-postseason-stat-authority · push · attempt 1](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48641308529)
- [codex/release-postseason-stat-authority · pull_request · attempt 2](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48641343056)
- [release/dec6-offseason · push · attempt 1](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48645674590)
- [main · push · attempt 1](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48650628980)

Under the exclusive writer lock the release replaced the existing scoped projection function and refreshed 407 reviewed round sources. All latest official source identities, hashes and appearance manifests matched. The first verification transaction rolled back on a JSON/JSONB comparison in the release check. A fresh read showed zero round subjects before retry. After correcting that comparison, 407 authoritative observations committed. Their projected payloads totaled 333,280 logical bytes (320,627 stored column bytes). A second pass produced zero additional observations. Production source hashes matched the isolated full-population replay. Independent live SQL fingerprints matched all 63,511 PP-02 inputs and checkpoint revisions across 1,101 pitchers. No full-game qualification or publication rule changed. The data checks compare complete production fingerprints to the replay; the HTTP and browser checks sample selected pitchers.

The pull-request browser job initially failed while installing system font packages. Only the failed job was retried and all checks passed. The normal scheduled writer completed successfully after projection (Render event evt-dcdh7muq1p3s738lmnvg). Relation permissions and row-security policies matched the prior fingerprint. Function privileges remained owner-only. Five accounts, 20 follows, five subscribers and 1,013 immutable publication artifacts matched their prior full-content checksums. The writer continued under its original authority and signed predecessor. The committed-publication verifier and recovery-workload replay both passed, including the 11 appearances in game 849799. No live failover was exercised.

Eight bounded live Performance responses measured 4,018–12,472 decoded bytes and 206–1204 ms client time. These are individual observations. Production desktop Chromium and mobile WebKit verified Blackburn’s postseason rates, inherited sample, unchanged season label and separate persistent current-state header.

[Production evidence](PHASE_1_FINAL_VERIFICATION.json)
