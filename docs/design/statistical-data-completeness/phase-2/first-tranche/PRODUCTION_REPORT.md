# Historical pitch source binding and first tranche

The retained postseason pilot and the complete three-game regular-season slate are public. All six frozen provider requests succeeded. One additional game's official pitch evidence remains retained and withheld at an existing projector permission boundary.

## Binding and release authority

A dated game binding uses the latest qualified, digest-pinned schedule, confirmed two-sided boxscore and subsequent official play-by-play. The box's original schedule confirmation must agree with the dated schedule revision. A changed digest, refusal, inconsistent game date, unsupported resumption or conflicting recorded pitching line stops projection. Game and pitcher identities, historical club, competition, role, outs and official pitch counts are checked where the application has existing lines. Counts by pitcher and fielding side must reconcile across the entire official box.

The existing projector writes the checkpoint and normalized rows in one transaction under the exclusive V3 writer lock. An existing edition preimage is reused for its season and predecessor. Start and completion receipts retain the individual source identities, acquisition times, digests and final revision. The normalized pitch fingerprint and accepted observation sequence identify corrections. Replaying an unchanged binding checks the stored totals and marker and returns the original completion receipt.

For a bound Savant review, each game must appear on the full official daily slate. The reader checks for unexplained missing prior listings, duplicate identities, missing or extra thrown pitches, pitcher and batter identity, and per-pitcher totals. Automatic calls remain in the provider response. The source timestamps remain independent. A caller replaying an older capture alone still gets its original same-capture interpretation. Movement values retain their provider labels and Decision X restrictions.

The pre-release census matched 63,511 PP-02 lines and checkpoint revisions across 1,101 pitchers. All 12 pilot appearances had zero public pitch and batter detail before projection. The signed recovery root, account, follow, subscriber and immutable artifact checksums passed. Supabase displayed 16.25 GB used on 32 GB and 210.059 GB uncached organization egress against 250 GB in the billing period.

The isolated PostgreSQL rehearsal used the existing projector's pitch-column restrictions and row policies. Reapplying the pilot returned the same completion receipt. A superseded PBP digest was refused even when presented alongside an otherwise valid daily capture. Local suites passed 43 source, normalization and deployment tests plus 17 correction, publication and queue tests.

## Production outcome

The pilot used its existing two observations and existing official schedule and box. All 12 old detail identities returned HTTP 409. Live ordered PP-04 results agreed with retained pitch identities, count after pitch, classifications, velocity, PA order and batter identity. All 313 official pitches and 78 PAs were served. Four automatic calls remained outside the thrown-pitch denominator. Saved response checksums reproduced all 12 pre-projection PP-02, PP-03 and PP-05 results after removing only the newly supported PP-03 entry observations and regenerating their selection IDs. Ten relief arms gained a known entry inning, including two entering in the eighth inning or later. The two starts retained identical response checksums. Pilot receipt 102041 took 5.05 seconds to project and 0.69 seconds to replay.

The [frozen manifest](ACQUISITION_MANIFEST.json) selects four unsupported games and two seasons. The smaller tranche included a full three-game daily slate, two reused boxes on that date, one genuinely missing box, and a separate game with existing batter evidence. Manifest SHA-256 is `d34045db4dc86bbce63649510bf7854dce48a7c12d9d50ed37ebcc7991f71a88`. It was committed as `50772ab8f18fc8f7a3719987147841161d4be822` before enqueueing.

| Official game | Date | Official thrown pitches served | Full ordered PAs | Represented pitchers |
|---|---|---:|---:|---:|
| 775326 | 2024-10-12 | 313 | 78 | 12 |
| 776220 | 2025-09-22 | 284 | 79 | 9 |
| 776221 | 2025-09-22 | 351 | 88 | 9 |
| 776222 | 2025-09-22 | 359 | 92 | 14 |

The full September 22, 2025 slate reconciled **994 of 994 thrown pitches** and **259 plate appearances** across 32 pitcher/game lines, plus nine automatic calls. The first attempt rolled back when three pitch batter identities disagreed in game 776221. Production retained each acquired response. Game 776220 and game 776222 passed independent official bindings under receipt 102044. The official feed explicitly identifies Ozzie Albies (645277) as the outgoing batter and Nick Allen (669397) as the incoming batter after pitch three of PA 33. A correction to the shared normalizer follows the ordered substitution for individual pitches while preserving the PA's credited batter. Missing previous-batter evidence on a thrown pitch withholds the sequence. A restricted-role PostgreSQL rehearsal matched every five-part Savant key and a second pass returned the same receipt. The full-slate production replay reused every retained response and returned receipt 102079. [Request outcomes, receipts and per-game field counts](verification.json)

The public pitch sequence population gained 44 appearances and 1,307 pitches including the pilot, yielding 4,214 sequences and 137,900 qualified pitches when applied to the immediately preceding verified population. The denominator remains 63,511 competitive appearances and 2,156,227 official pitches. The 2026 game's previously stored batter observations count toward the prior baseline. Distinct appearances newly gaining batter detail from the pilot and September slate total 44. Publication completeness and measurement coverage retain their existing meanings.

### Held game and decision required

Game **823440**, July 16, 2026, has eight pitching lines and 70 existing ordered PAs. Read-only replay of retained observation 46854 matched 258 thrown pitches by pitcher against confirmed box 9639 and all 70 existing PA indices and batters. Production rejected the marker update and rolled the projection back. The original marker and batter sequences remain available, with zero current pitch rows for the game. Further acquisition offers no benefit here.

Checkpoint 129 in `public.play_by_play_processed_games` already exists. Production column grants deny the projector updates to `pitches_seen`, `pitches_stored`, `current_pitch_count` and `accepted_pitch_source_authority`. The necessary transition records three counts of 258 and the authority `mlb_stats_api:final_play_by_play`. The existing permitted transition fields bind this change to PBP receipt 46854. The present PA fingerprint is `b4c7cbe473bc7bafdf59a850b15c34ddfbdd263192bc43f582c88ac56e390367`. If approved, rehearse and apply one transaction with a database-enforced restriction to this marker, game, source, original fingerprint and exclusive writer lock. Restore and independently verify original grants and policies. The worker, publisher and ordinary writer require no changes. No grant or schema change was applied in this tranche.

## Measurements and resources

Each acquisition had one attempt. The source receipts retain provider scopes, acquisition times and hashes. The tranche transferred **1,168,139 provider response bytes**, **3,400,339 decoded bytes**, with 8.80 seconds summed acquisition/retention work and 0.60 seconds client CPU. The five September requests include one box, three PBP responses and one CSV. The daily CSV arrived uncompressed. Projected Game Log details retain provider-native coordinates. Across delivered games, 1,307/1,307 official pitch records carry release speed. 212/212 fair balls carry exit speed. Each normalized field and its per-game counts are included in the evidence file. The full-slate Savant measurement denominator is 994 thrown pitches. Missing fields remain unknown. Decision X continues to restrict public movement interpretations.

| Measurement window | Database size Δ | Pitch/PA/marker table Δ | Their index Δ | Raw payload table Δ | Cluster WAL advancement | Database temp bytes Δ |
|---|---:|---:|---:|---:|---:|---:|
| campaign-end | 557,056 | 172,032 | 49,152 | 196,608 | 758,680 | 21,413,099 |
| pilot-end | 122,880 | 0 | 57,344 | 0 | 626,944 | 0 |
| tranche-end | 2,473,984 | 876,544 | 172,032 | 1,245,184 | 32,668,048 | 0 |

Representative live reads used one ledger request plus the selected detail, batter and pitch requests. Successful responses ranged from 1,297 to 25,869 bytes and 123.1–988.9 ms, client wall time. Per-request results are attached.

The dashboard showed 16.25 GB used and 15.75 GB free on a 32 GB disk during the tranche. It reports rounded physical utilization. PostgreSQL relation sizes include allocated pages and can reflect rolled-back writes or reuse of existing pages. Cluster WAL includes other workloads. Per-operation hosted CPU, memory maxima, invoice delta and billable Supabase-to-Render bytes are unavailable. Client RSS and CPU are measured separately in the evidence file. Provider traffic and retained PostgreSQL bytes use different accounting boundaries.

## Remaining campaign decision

Remaining exact scopes comprise 8,353 official PBP requests, 6,884 conditional boxes and 801 daily captures. Conditional schedules and out-of-scope games still require separate justification. [Deduplicated inventory](remaining-requests.csv.gz)

At the retained historical mean MLB response sizes and the observed regular-slate Savant bytes per pitch, the estimate is 7.86 GB decoded, 2.81 GB over the provider connection at observed encodings and 3.09 GB physical payload columns. The one-small-slate estimate for Savant is sensitive to full-day size. One remote pass through decoded source bodies could transfer roughly 7.86 GB plus envelopes, reused boxes/schedules and query overhead. Actual billable egress depends on the execution location, body caching and other organization traffic. [Forecast assumptions and source-family estimates](campaign-estimates.json)

Allow approximately 2.3–4.5 GB of additional normalized relations and indexes, based on the isolated 313-pitch pilot and the smaller production inserts including rollback overhead. Allow 10–25% extra for revision history, free space within relations and receipts, plus at least 2 GB working headroom. At this sample size the 32 GB allocation can support a staged campaign subject to disk checks. A one-pass $0 incremental hosting scenario assumes the existing compute, storage and shared egress quotas continue to cover usage. No charge was attributed to this tranche. Measure after each slate before committing to a full campaign.

At observed serialized provider/retention times the inventory requires about 5.4 active hours of acquisition. At 3–6 seconds of projection per game, allow another 7–14 active hours, plus ordinary writer lock windows, verification and any withheld games. Plan 1–3 elapsed days only if the batches can run continuously within those constraints. Large-day peak working memory, revision frequency and provider throttling remain material uncertainties. Recommend one complete date at a time, capped at 10–15 games and a single daily capture per checkpoint. Begin with two or three more dates before considering a larger batch. Prioritize full identity checks for replacements of either participant during a PA. A future ordinary writer upgrade is a separate release decision. The pinned writer does not contain the new pinch-hitter correction.

## Release and integrity

| Authority | Exact revision |
|---|---|
| Initial historical binding API | c11ae992b7683f1d223c301f52b2dacfa936defd |
| Final Render API | d735571943c7c2bdd10a12246a42ab6ab432a288 |
| Vercel frontend | 37c55398b55121c2f90c01f1d54d27d997d72042 |
| Scheduled Sync V3 writer | 300e846642b5644a133bfd904ce3caf7d74247fc |

Render's final deployment is `dep-dcdkbmd6e07s739dka7g`. The initial release passed 60 local regression tests. The substitution revision passed 23 targeted tests, including explicit outgoing batter and missing identity cases. The corrected full-slate PostgreSQL rehearsal applied and repeated under the restricted projector role. All nine hosted jobs passed on both the review and release branches for each API revision.

[codex/phase2-historical-binding c11ae992](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48665587820) · [release/dec6-offseason c11ae992](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48669214562) · [codex/phase2-historical-binding d7355719](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48674765783) · [release/dec6-offseason d7355719](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48678201622)

Production verified the original signed recovery receipt, 26-edition predecessor chain, exclusive writer revision, workload recovery proof, unchanged account/follow/subscriber and immutable artifact checksums, and unchanged affected official lines and pitcher-season evidence. The source binding requires no schema or privilege changes. Date-scoped observations remain independent of the publication archive.

At close the refreshed dashboard showed 16.25 GB used of 32 GB, 4% CPU, 53% RAM and 17 of 90 connections. From the tranche baseline to close the entire PostgreSQL database grew 5,873,664 bytes across ordinary synchronization, the CI pause and the historical work. The six retained payload columns occupied 1,386,994 bytes. The first and last provider receipt timestamps span 92 minutes 36 seconds including the safety pause and release. Full-slate projection took 4.12 seconds after the independently published pair. Peak observed projection-client RSS was 119,074,816 bytes. One replay connection timed out after the original commit. Independent readback confirmed receipt 102079, and resumed execution returned the same receipt without acquisition. The final census independently reproduced all 63,511 PP-02 statistical rows across 1,101 pitchers.
