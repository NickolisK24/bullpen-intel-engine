# Four-checkpoint production reconciliation

**All eight previously withheld official games now serve pitch detail. Bulk acquisition is paused on a reproducible cross-source qualification defect.** This replay made zero provider requests. The frozen inventory still contains 8,302 play-by-play, 6,842 conditional boxscore and 794 daily Savant scopes.

## Production results

| Represented date | Official games | Official PAs | Official throws | PP-02 appearances with pitches | PP-02 throws | Production daily Savant result |
|---|---:|---:|---:|---:|---:|---|
| 2024-04-04 | 6 | 473 | 1,872 | 44 | 1,555 | Withheld. Shifted sequence includes unmapped official ball-in-dirt and in-play descriptions. |
| 2024-06-17 | 9 | 703 | 2,719 | 61 | 2,401 | Withheld. Shifted sequence includes blocked swinging strikes. |
| 2025-03-28 | 9 | 659 | 2,510 | 76 | 2,482 | Qualified under the deployed matcher. Receipt 102238 repeated identically. Four automatic calls excluded. |
| 2026-03-27 | 8 | 568 | 2,246 | 70 | 2,246 | Withheld. The proposed ordinary-foul alias resolves four ordinal shifts. An independent check found a release-speed disagreement elsewhere on the date. |

All 14 approved MLB identities were admitted once, covering 15 pitcher/game occurrences. The resolver checked names, current and archived identities, official game participation, pitching sides, batter identities and official pitch counts. Each new directory entry is inactive without current club assignment. Repeated resolution returned the original IDs. The three new official-only receipts 102232, 102234 and 102236 repeated identically. The existing eight-game March 2026 checkpoint was read back. Per-date production JSON contains the MLB and application IDs, historical sides, source observation IDs and digests. The production field census separates competition, season and batted-ball measurements. [March 28 daily receipt](production-2025-03-28.json) · [Production field census](CENSUS.json)

| PP-02 population measure | Before replay | After replay |
|---|---:|---:|
| Games with pitch detail | 513 | 521 |
| Complete appearance sequences | 4,590 | 4,638 |
| Qualified thrown pitches | 150,731 | 152,504 |
| Batter sequences | 10,652 | 10,700 |
| Qualified batter rows | 92,411 | 92,853 |
| Known release speed | 150,702 | 152,475 |
| Known spin rate | 150,646 | 152,419 |
| Known horizontal plate location | 150,702 | 152,475 |
| Known launch speed | 26,043 | 26,335 |
| Relief entries with inning and score margin | 8,224 | 8,261 |

The denominator for qualified thrown-pitch coverage is 2,156,227 official pitches across 63,511 qualified appearances. Game-level official comparisons include additional participants outside this profile population. Daily Savant field coverage has its own denominator. For March 28, all 2,510 throws had release speed and spin rate and 2,509 had effective speed. Movement publication restrictions remain in force.

## Release blocker

Read-only comparisons paired official and Savant pitches within each game and PA in thrown-pitch order. All 9,347 classified pitches agreed on pitch type. The automatic-call counts and categories agreed within every PA. PBP receipt 47140 reports 83.6 mph for game 824946, PA 53, pitch 3. Savant receipt 47141 reports 83.5 mph. The source values remain available independently. [Measured disagreement](2026-03-27-speed-comparison.json)

The matcher returns early on equal numbered pitcher and batter keys. Changing the Savant speed on that pitch to 120.0 or changing its foul to an intentional ball still produced a successful 2,246-pitch reconciliation in isolation. In the shifted sequence of game 823243, replacing the retained four-seam classification with a slider also passed. Altered pitcher, call and velocity controls on the shifted ordinary foul were correctly refused. The deployed implementation independently accepted altered speed, call and pitch type at a matching key on the 2025 slate. These mutations existed only in test inputs. The defect can recur on future dates with fully populated identities. The official thrown-pitch totals were independently checked. [March 2026 controls](matcher-controls.json) · [Second-date controls](deployed-matcher-controls-2025.json)

The review branch codex/phase2-ordinary-foul contains c2bc43f01123adff09d365d7f3050482fe9a2e6f. Its production behavior change is the single ordinary-foul alias. Focused tests returned 12 passed and one conditional skip. All four retained slates were rehearsed against isolated PostgreSQL. The release branch and Render API remain at dfcaae8472d40341348c5981b2eef2b0b11e237e. The scheduled writer remains at 300e846642b5644a133bfd904ce3caf7d74247fc. No frontend release was performed.

**Recommended decision.** Approve a targeted matcher correction covering both unshifted and shifted pitches. Verify call mapping, pitch type and speed independently of ordinal equality. Preserve per-source values and withhold conflicting measurements. Where the existing receipt cannot distinguish identity qualification from measurement agreement, withhold the daily receipt until that distinction is reviewed. Replay the four retained dates and both negative-control populations before dispatch. This needs no additional provider data.

## Operational checks

All 128 public Game Log requests succeeded across 32 games, including the ledger, selected detail, batter sequence and pitch sequence for one representative qualified pitcher per game. Responses ranged from 1,238 to 25,241 decoded bytes and 113.0 to 360.5 ms. Independent SQL readback compared every projected pitcher's count with the official box and every PA's order and batter ID with retained play-by-play. Account, follow, subscriber and immutable-publication checksums matched. All 63,511 Phase 1 signatures matched across 1,101 pitchers. Signed recovery verified through tip 5880 from root 5849. The post-execution check found zero held advisory locks, outstanding acquisition leases, orphan projection starts, temporary policies or protected checkpoint grants. Render recorded a successful ordinary scheduled run at 04:16:26 UTC. [Phase 1 signature](post-signature.txt) · [Recovery proof](post-recovery.txt) · [Integrity](post-integrity.txt) · [Security](post-security.txt)

The organization dashboard showed 214.601 of 250 GB uncached egress, 15.70 GB physical disk free, CPU 4% and RAM 52%. The existing five-day stress model gives $9.01 at $0.09/GB. An independent eight-game readback received 5.81 MB over its database connection, beyond the original acquisition-process meter. Applying that sample to 8,302 remaining games adds an estimated 6.03 GB and gives approximately $9.56 shared exposure with the existing 16 GB campaign projection, 118.56 GB ordinary demand and 1 GB checkpoint reserve. This is a sensitivity estimate. Shared usage cannot be attributed exactly and meter updates may lag. Actual incremental billed cost for this replay was unavailable. A fresh meter reading and forecast are required before dispatch. No billing configuration or infrastructure change occurred. [Socket measurements](../db-network.ndjson) · [Supabase egress pricing](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

The March 2026 slate's eight original official-only projections also returned their existing receipts inside a read-only transaction. All four retained dates were revalidated using both deployed and proposed code against production normalized rows. [Existing receipt replay](original-2026-receipt-replay.json) · [March 2026 date review](2026-03-27-retained-review.json)
All nine hosted review checks passed on the ordinary-foul revision. Release-branch promotion was held at the independent correctness check. [Hosted CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48710362299)
