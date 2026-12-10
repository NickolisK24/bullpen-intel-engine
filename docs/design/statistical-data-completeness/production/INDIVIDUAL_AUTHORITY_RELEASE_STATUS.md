# Individual pitcher statistical authority

[Final production release and verified coverage](PHASE_1_INDIVIDUAL_AUTHORITY_PRODUCTION_CLOSEOUT.md)

**Pre-release disposition.** The two retained archive scopes were admitted under the existing exclusive V3 worker lock. The Performance API and database schema are still on the previous release. The proposed source projection requires schema approval. The production API role cannot inspect private candidate source revisions or refusals, and its existing public source catalog has no season-log observations. The candidate implementation copies only the authorized fields into existing versioned source-observation storage. Its two triggers maintain supersession at the source transaction boundary. It introduces no new tables or grants. Installing the functions/triggers and seeding the scoped observations are pending.

**Private implementation.** Branch `codex/individual-statistical-authority`, commit `a608840a7ea9d9e3f307602bc1394ad7bd3b46d4`. GitHub declined to start the required private CI jobs, citing an account payment or spending-limit issue. No release branch promotion or new deployment occurred. [Private CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48615402956)

## The 26 residual appearances

| Scope | Result |
|---|---|
| 22 archive-only appearances | Two original regular-season 2026 source bodies supplied the missing accepted scopes. Byte digests and original observation times agreed across both archive representations. Each body was revalidated with the existing V3 response inspector. |
| Two additional appearances with boxes | Games 823841 and 824893 for MLBAM 663362 agree across season, box, credited side, role and applicable component values. Pitch counts were 39 and 30 respectively. |
| Two pitching-line conflicts | MLBAM 670990, game 746731, 53 stored pitches versus 54 official. MLBAM 592094, game 823044, 11 versus 12. Bounded checks found no corresponding retained candidate box, play-by-play or live feed, legacy game-source reference, or credited pitch-event rows for either arm. Both canonical lines were preserved and the season path withholds them. |

The 24 reconciled appearances came from 16 appearances for MLBAM 681810 and eight for 663362. Production source IDs 44592 and 44593 preserve SHA-256 digests `068da44c50b6932424e58fde257105e3637bbfed31fe72e673a6d1bc8d5bd65b` and `af2232e6140ee27c3147c1167778cd2811881fcaa5a182b18430397d2d44ea46`. The writer replayed retained bytes, kept the original observation timestamp on each, and selected both existing IDs on repeat. Zero MLB requests were made. The 31-game pilot is a subset of the preserved 6,827-game inventory. Neither was executed. Neither is recommended for this release.

## Isolated API and live comparisons

Local PostgreSQL replay used 2,348 regular-season source scopes, 1,938 box scopes and the 63,511 qualified competitive appearance keys from the retained-production closeout. Latest revisions, refusals, historical side, role, explicit zero, malformed and missing evidence, changed canonical components, short windows and incomplete samples were checked. A later receipt changed the projected revision. A refusal superseded the accepted projection, an older observation failed to revive it, and repeat refresh produced no new observation. Existing PP-02 and team readers retained their own contracts. Independent innings-based calculations matched the Flask Performance endpoint for both Chavez selections.

| Atlanta 2024 relief | Appearances | Earned runs | Recorded outs | Isolated ERA | Isolated WHIP |
|---|---:|---:|---:|---:|---:|
| Season | 46 | 22 | 190 | 3.13 | 1.25 |
| Last five | 5 | 1 | 23 | 1.17 | 0.78 |

The live Atlanta sample still returns 2/46 covered ER inputs, a withheld ERA, and 1.25 WHIP. The live Cleveland sample returned 3.28 ERA across 26 appearances. Blackburn’s four postseason appearances returned 0.33 WHIP and a withheld ERA. [Live API samples](INDIVIDUAL_AUTHORITY_LIVE_READS.json)

Production revisions verified for the frontend, API and writer are `522a11d0b5e29a44d0ee71a678c71e226aacaf8e`, `010e5ce52df1b98f1ef40d55b4f77e3b2d639fe2` and `300e846642b5644a133bfd904ce3caf7d74247fc`, respectively. After archive admission the exclusive V3 mode and pin matched, publication 5876 passed its proof, the 24-edition chain led to root 5849, and the retained recovery check matched game 849799 with 11 appearances. Account, follow, subscriber and immutable-publication checksums matched the preceding repair. No failover was performed.

## Field and pitcher-season coverage

Each field count below is the number of selected appearances with a usable value or rate input. An appearance with zero recorded outs can supply valid components but cannot alone yield ERA. Public negative decisions and separate IBB retain their existing restrictions.

| Field | Live regular | Isolated regular | Live postseason | Isolated postseason |
|---|---:|---:|---:|---:|
| Qualified appearances | 62,691 | 62,691 | 820 | 820 |
| Games started / known role | 62,691 | 62,691 | 820 | 820 |
| Recorded outs / innings | 62,691 | 62,691 | 820 | 820 |
| Pitches | 62,691 | 62,691 | 820 | 820 |
| Batters faced | 62,689 | 62,689 | 820 | 820 |
| Hits | 62,691 | 62,691 | 820 | 820 |
| Runs | 26,857 | 26,857 | 297 | 297 |
| Traditional earned runs | 34,338 | 62,690 | 281 | 281 |
| Traditional home runs | 25,195 | 62,690 | 121 | 121 |
| Walks | 62,691 | 62,691 | 820 | 820 |
| Traditional strikeouts | 51,074 | 62,690 | 560 | 560 |
| Hit batters | 62,689 | 62,689 | 820 | 820 |
| Wild pitches | 62,689 | 62,689 | 820 | 820 |
| Separate intentional walks | 0 | 0 | 0 | 0 |
| Save decision | 3,886 | 3,886 | 52 | 52 |
| Hold decision | 8,143 | 8,143 | 101 | 101 |
| Blown-save decision | 2,179 | 2,179 | 27 | 27 |
| ERA, HR/9, K/9, BB/9, K%, BB%, K−BB% inputs (each) | 15,603 | 62,689 | 0 | 0 |
| WHIP inputs | 62,691 | 62,691 | 820 | 820 |
| Eligible relief appearances | 48,128 | 48,128 | 0 | 0 |
| Qualified inherited / inherited scored pairs | 12,013 | 48,126 | 0 | 0 |

Among 2,348 recorded regular pitcher-seasons, the isolated reader defines ERA and the three per-nine rates for 2,345, the three BF-based rates for 2,346 and WHIP for 2,347. Among the 2,263 verified complete regular seasons alone, these respective counts are 2,260, 2,261 and 2,262. The two line conflicts withhold affected rates. A zero-outs scope withholds outs-based rates. All 56 partial and 29 unverified regular selections support descriptive sample rates while retaining their own season-coverage labels. The current release defines ERA for 236 recorded scopes, including 234 verified complete scopes.

Inherited-runner percentages require all selected relief pairs and a positive runner denominator. They are defined in 1,480 recorded regular scopes in isolation versus 108 under the live contract. Across the 225 recorded postseason scopes, 224 have a defined WHIP. The season-log extension grants zero postseason component or inherited-pair qualifications. [Full census and sample components](INDIVIDUAL_AUTHORITY_COVERAGE.json)

## Verification results

The final local backend run passed 212 PostgreSQL and statistical regression tests. The frontend passed 1,337 tests and its production build. All eight Chavez rates agreed with independent sums for the season and last five appearances. Both private branch CI runs were refused before a runner started. Local regression results establish isolated behavior only.

## Release decision

Resume promotion only with passing release CI and approval for the database projection. Validate its installation, source scopes and final census under the existing writer controls. Exercise production Performance selection invalidation and compare live rates to the isolated baseline before calling the release complete. Rollback order is the previous API followed by removal of the two triggers and their dedicated functions. Preserve versioned source observations.
