# Historical call registry review

The read-only audit covered all 17 received daily Baseball Savant responses in the production evidence store. All 17 had corresponding retained official play-by-play for their games. The audit compared events within the official game and plate appearance, required continuous provider ordinals and equal event counts, and tabulated exact official code/description and Savant description/outcome pairs. The 36,415 thrown pitches and 115 automatic events used 20 distinct pairs. Eighteen pairs were already registered. Three thrown pitchouts and one automatic ball accounted for the two additions. All other observed pairs were already supported. This audit describes the retained population.

The official thrown pitchout requires code P, description Pitchout, Savant description pitchout and outcome B. The non-thrown event requires code V, description Automatic Ball, Savant description automatic_ball and outcome B. Earlier timer and intentional-ball variants retain their own explicit entries. Both provider descriptions and official event kind remain significant. A matching call does not confer classification or speed agreement. [All pairs, counts, sources and newly observed locations](audit.json)

Local regression testing passed 23 tests with isolated PostgreSQL enabled. Positive and negative tests exercise pitchout versus ordinary ball, automatic versus thrown events, wrong outcome, ownership, sequence changes, missing measurements and independent measurement disagreement. The three full-date PostgreSQL rehearsals reconciled 8,174 thrown pitches and excluded 13 automatic events. Repeat projection returned each rehearsal's original receipt. Independent source comparison reproduced all five withheld field claims. One example is the April 24 pitchout in game 778193, where the official SI and Savant PO classifications differ. [Test result](tests-pg.log)

A separate production aggregation checked 173,266 current fingerprint-matched competitive pitch rows across the recorded era, including games outside the paired daily captures. All 15 persisted thrown-call pairs appear in the audited registry. [Official call counts](official-calls.json)

## Production replay

API revision `ad60a0c79ca52a116b21179712075b3b869737f3` is live on Render deployment `dep-dcdv025bedkc73ahek2g`. Both [candidate CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48778281718) and [release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48781923289) passed nine checks on their first attempt. The scheduled writer remains at `300e846642b5644a133bfd904ce3caf7d74247fc`.

| Date | Production receipt | Official throws | Automatic events | Classification agreements | Speed agreements |
|---|---:|---:|---:|---:|---:|
| 2024-09-09 | 102552 | 2,685 | 2 | 2,685 | 2,684 |
| 2024-09-16 | 102554 | 2,872 | 8 | 2,870 | 2,871 |
| 2025-04-24 | 102556 | 2,617 | 3 | 2,616 | 2,617 |

Production matched each isolated review, including every recorded measurement exception. Repeat execution returned the same receipts. Public Game Log checks covered all 28 games, with one selected profile per game and 112 successful responses. Replay made zero provider requests. The 63,511 Phase 1 signatures and account and immutable-publication checksums matched. Protected grants and policies matched the preflight, no checkpoint was orphaned, and signed recovery verified through publication 5881. Bulk acquisition resumed from 15,801 pending scopes. [Security](post-security.txt) · [Recovery](post-recovery.txt) · [Statistical signatures](post-signatures.txt) · [Publication and account integrity](post-integrity.txt)
