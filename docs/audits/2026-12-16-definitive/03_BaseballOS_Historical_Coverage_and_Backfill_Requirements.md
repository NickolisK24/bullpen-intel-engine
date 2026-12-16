# Historical evidence and acquisition requirements

**Proposed contract.** January 1, 2023 through December 16, 2026 for dated organizational queries, then append forward. Regular season and postseason from first competitive pitch through final out for each of those years. Four seasons align with the actual player research selectors and stored logs. The club archive currently supports 2026 only. Earlier history, spring training, exhibitions and minor-league pitch tracking are outside this completion decision. Record affiliate assignments when they explain MLB personnel. For earlier career facts, label the separately sourced scope. Never synthesize old editions.

## Measured production inventory

The following compares distinct MLB final game IDs against production IDs in game logs and current pitch events. Each cell counts games containing **any** record. It does not certify all pitchers, both clubs, every throw, measurement quality or original source bytes. The official control deduplicates repeated appearances of a gamePk on the schedule. These are fresh SELECTs and MLB GETs. Game rows and throws include starters to preserve the denominator.

| Season/phase | MLB expected games | Games with log / missing | Games with pitches / missing | Stored line rows | Stored pitch rows | Measured speed / spin / launch speed |
|---|---:|---:|---:|---:|---:|---|
| 2023 regular | 2430 | 2430 / 0 | 1428 / 1002 | 20,625 | 423,929 | 423,657 / 421,118 / 73,406 |
| 2023 post | 41 | 41 / 0 | 0 / 41 | 412 | 0 | 0 / 0 / 0 |
| 2024 regular | 2429 | 2429 / 0 | 2417 / 12 | 20,692 | 706,006 | 705,441 / 702,092 / 123,151 |
| 2024 post | 43 | 43 / 0 | 34 / 9 | 451 | 10,178 | 10,178 / 10,178 / 1,718 |
| 2025 regular | 2430 | 2430 / 0 | 2418 / 12 | 20,868 | 706,888 | 706,761 / 705,016 / 123,895 |
| 2025 post | 47 | 47 / 0 | 36 / 11 | 476 | 10,712 | 10,712 / 10,712 / 1,823 |
| 2026 regular | 2429 | 2429 / 0 | 2377 / 52 | 20,800 | 699,041 | 698,674 / 697,560 / 121,382 |
| 2026 post | 40 | 40 / 0 | 40 / 0 | 406 | 11,513 | 11,513 / 11,505 / 1,931 |

Launch speed applies to tracked batted balls. Subtracting it from all pitches would manufacture missing measurements. Regular-season game logs span 863, 855, 873 and 868 distinct pitchers respectively. Stored complete player-ledger proof rows cover 60, 622, 722 and 868 distinct regular-season pitchers respectively, at differing target cutoffs. In 2026, 438 pitchers also have incomplete proof rows at some cutoffs. Counts cannot be subtracted to infer full-season qualification.

### Regular season by represented club

Each year cell gives stored credited lines / distinct pitchers. The final columns give independently scheduled / workload-qualified 2026 club-games in the prior production census. The fresh 30-club check validates a single September week. Earlier qualified team window counts have no published denominator. Historical names follow season-specific organization identity.

| Club | 2023 | 2024 | 2025 | 2026 | 2026 regular | 2026 postseason |
|---|---:|---:|---:|---:|---:|---:|
| ATH | 694/41 | 693/32 | 673/35 | 719/35 | 162/77 | 0/0 |
| ATL | 694/32 | 643/30 | 682/46 | 661/36 | 162/101 | 7/7 |
| AZ | 709/34 | 698/32 | 665/42 | 711/34 | 162/101 | 0/0 |
| BAL | 722/31 | 708/34 | 705/41 | 702/32 | 161/93 | 0/0 |
| BOS | 676/33 | 696/34 | 698/35 | 650/32 | 162/95 | 2/1 |
| CHC | 672/27 | 658/36 | 685/33 | 680/40 | 162/96 | 2/2 |
| CIN | 767/40 | 696/32 | 712/28 | 736/33 | 162/115 | 0/0 |
| CLE | 707/29 | 754/30 | 693/26 | 717/25 | 162/83 | 11/11 |
| COL | 706/34 | 657/33 | 693/31 | 661/34 | 162/86 | 0/0 |
| CWS | 683/32 | 698/35 | 694/32 | 703/33 | 162/101 | 7/7 |
| DET | 695/32 | 666/26 | 670/39 | 667/30 | 162/90 | 0/0 |
| HOU | 675/24 | 672/32 | 680/36 | 691/34 | 162/100 | 2/2 |
| KC | 688/36 | 668/31 | 709/27 | 695/37 | 162/105 | 0/0 |
| LAA | 653/39 | 677/40 | 717/41 | 682/34 | 162/91 | 0/0 |
| LAD | 713/39 | 727/40 | 743/40 | 700/33 | 162/89 | 8/8 |
| MIA | 706/32 | 718/45 | 677/31 | 705/28 | 162/95 | 0/0 |
| MIL | 680/34 | 680/36 | 712/33 | 671/34 | 162/102 | 13/13 |
| MIN | 647/29 | 697/34 | 705/37 | 699/34 | 162/109 | 0/0 |
| NYM | 685/37 | 677/37 | 703/46 | 665/39 | 162/88 | 0/0 |
| NYY | 665/32 | 683/33 | 695/34 | 693/28 | 161/85 | 5/4 |
| PHI | 685/26 | 679/29 | 667/28 | 692/31 | 162/76 | 3/3 |
| PIT | 691/30 | 675/32 | 672/31 | 694/31 | 162/99 | 0/0 |
| SD | 669/30 | 701/26 | 739/28 | 712/24 | 162/82 | 6/6 |
| SEA | 712/35 | 685/28 | 712/33 | 667/30 | 162/77 | 0/0 |
| SF | 658/24 | 726/31 | 677/31 | 690/39 | 162/84 | 0/0 |
| STL | 646/28 | 670/25 | 649/24 | 711/30 | 162/84 | 0/0 |
| TB | 698/40 | 704/30 | 679/30 | 684/33 | 162/89 | 14/14 |
| TEX | 629/31 | 645/34 | 685/29 | 698/34 | 162/82 | 0/0 |
| TOR | 712/26 | 711/34 | 732/38 | 768/41 | 162/83 | 0/0 |
| WSH | 688/28 | 730/25 | 745/30 | 676/44 | 162/94 | 0/0 |

In 2026 the gap is 2,106 regular-season club-games and two postseason club-games without qualified line-level team workload. A club-game can have a correct result and partial starter/bullpen lines. Zero scheduled playoff games for an eliminated club is a legitimate zero. A zero-out appearance remains eligible. Unreconciled games prevent a complete selected total.

### Personnel and publication ledgers

| Evidence unit | Expected / acquired | Qualified, conflicting or missing | Public usability |
|---|---|---|---|
| MLB club-day-list for active and 40-man | 1,446 days × 30 × 2 = 86,760 scope keys. Private writer confirmed complete two-list cohorts on Oct 28–29 and Dec 4–16, 2026, or 900 keys. Different request parameters and repeated reads collapse to one key. | 85,860 lack this specific V3 confirmation. Legacy public snapshots cover 4,650 MLB club-days and 1,201 distinct MLB player IDs across 155 dates from July 5–Dec 6, 2026. They cannot be subtracted as two complete lists. Older source availability for every missing key remains unmeasured. | Current read has 715 membership rows across 30 clubs on Dec 16; 665 appear at pitcher/two-way position in each official list. The 50 other IDs require separate position/eligibility adjudication. Individual historical positives can be usable with observation time even on a partial day. Team roster history remains a local candidate. |
| Transactions by league-day | 1,446 expected query days. Production has 311 overlapping writer windows: 271 success covering 164 distinct dates, 40 partial covering 16 dates. Combined bounds June 28–Dec 16, 2026. These status sets can overlap. Private V3 store has 24 distinct transaction request keys. | 6,661 canonical named participant rows, 6,626 distinct transaction IDs through Dec 15. Of these, 4,717 have unknown normalized category. Zero 2023–25 production rows. Expected movement count and genuinely unavailable identities unknown until the entire official window and controls reconcile. | On live rows, 1,230 have explanatory linkage eligibility, and applying the released individual public projector independently yields 1,221 named legs: 413 options, 361 recalls, 121 outright, 121 DFA, 86 contract selections, 46 claims, 37 releases and 36 trades. This establishes individual projectability; historical presentation still requires the relevant window and temporal authority. Verify complete-window proof, participant and dated membership. A successful empty response has a different meaning from no fetch. |
| Affiliate/full and non-roster details | Private receipt inventory includes 450 distinct fullRoster and 450 nonRosterInvitees request keys. Historical affiliate universe must derive from dated organization/league and sport mappings. | The 143,336 legacy snapshot rows overall include non-current-MLB club IDs. Do not equate that count with missing or complete affiliate assignments. | Only positively observed status and effective transitions. Document uncovered affiliate-days separately. |
| Game context and pitches | Expected lines from final box; expected throw opportunities from reconciled events and pitch counts. Current-version game context has 2,521 relief rows in partial state. Historical PBP/Savant coverage is field-specific. | 1,724 of these rows have entry outs; a runner count being present does not certify inherited runs scored. Measurement/instrument omissions are distinct from missing acquisitions. Recount expected eligible swings/BBE per game. | Player can expose qualified samples. Team totals and changes require comparable sources across the whole selected population. |
| Publications | Inventory of 10,174 actual originals. 9,358 Team State editions received notices; 816 other publications are governed separately. | Older census identified 866 editions in the union of demonstrated chronology/roster issues; the other 8,492 Team State notices document provenance limits. Missing frozen membership may be unrecoverable. | Keep edition, correction and source cutoff immutable. Publish later research separately. No “missing edition” inferred for a day when publication was never required. |

## Candidate custody and unresolved identities

The three approved acquisitions were isolated candidate work. On July 31, 2025 MLB returned 201 source entries and 111 distinct transaction IDs. The candidate reconciled 191 named legs, including David Bednar's 860392 trade. Eight team/scope controls support both club sides and his transaction-day 40-man, not-yet-reported observation. September 24, 2026 committed 31 named legs, including Schmidt’s 943846 placement effective September 21. Rows replayed without creating another window. July 25 sent 48 named legs against 49 retained product rows; two attempts produced zero committed windows. Matz's 931163 activation is source-backed; its public window failed. Kurtz 931317 has independent corroboration. No authoritative connection establishes that 931168 is its duplicate. Keep both preimages, revisions, exact refusal and digest. No implicit merge, deletion or historical suppression. [Candidate evidence and exact revisions](/Users/nikko/Documents/BaseballOS-Organizational-Roster-Transaction-Context/BaseballOS_Organizational_Roster_Transaction_Context_Verification.md)

## Coordinated acquisition specification for later authorization

1. Freeze expected sets by season, competition, club, UTC retrieval cutoff and MLB baseball date. Generate all 86,760 base roster keys and 1,446 league-day transaction keys. Include offseason and no-game dates. Seed from retained qualified bytes and candidate receipts after digest and scope verification. Build the separate game, credited-line and pitch manifests from the official schedule and boxes.
2. Acquire bounded league transaction days once; use side-club, participant and adjacent-day responses for discrepancy adjudication. Preserve unnamed and nonpitcher legs internally to prove completeness. Fetch both roster lists each club-day; use full, affiliate and non-roster scopes when needed for a status, conflict or assignment. Track per-scope set membership, dated pitching/two-way eligibility, source position, actual observation time and corrections. A day-grain answer cannot establish time-of-day order.
3. Persist source bytes or content-addressed references with parameters, observed time, hash and classified outcome. Normalize immutable IDs, both participating clubs and dated ownership before filtering to relievers. Evaluate gaps by day and field: received, qualified, legitimately empty, unresolved, unavailable after source review, retryable, and publicly eligible. Never fold an unresolved identity into unavailable. Report overlap explicitly across legacy and V3 stores.
4. Recover competitive hierarchies in order: finalized game and continuation, credited staff and role, official lines, ordered plays and runner responsibility, pitch identity, optional measurements, then derived summaries. Reconcile each club/reliever partition to official season/game populations. Enable an interval only when its own authority passes. Publish coverage even for incomplete partitions.
5. Checkpoint by domain/season/date with idempotent keys, one projector per overlapping canonical identity/window, bounded independent GETs and backpressure. Retry transient source failures with jitter and respect provider retry instructions. Quarantine changed responses, re-derive dependents and retain previous versions. Replaying identical bytes must create no additional version, event, interval or edition. Changed bytes must produce an explainable diff. Verify restoration with the saved old and new inputs.
6. Run offline projection and dry-run public qualification before any separately authorized acquisition or production promotion. Recompute member-day and event-leg differences for all clubs. Recheck Jul 25 against the retained preimage last. Release only certified partitions and retain their explicit known gaps. Original historical publications do not change.

## Capacity and elapsed-time model

Four official July 31 sample days (LAD 2023, DET 2024, PIT 2025, TB 2026) yielded an average 10,254 raw bytes per active/40-man response, roughly 1,725 bytes gzip and 0.342 s/request; four transaction responses averaged 48,951 bytes raw, 6,283 compressed and 0.247 s. Deadline samples overweight transaction volume. Full-roster response sizes are much larger than active lists. Historical “40Man” returned up to 50 entries in this pilot; use actual status codes and exemptions before making a roster-capacity claim.

At these means the gross base plan needs about 0.96 GB raw or 0.16 GB gzip for one generation, before versions, indexes, replicated storage, backups, affiliate evidence and rechecks. At **two source requests per second total**, 88,206 base calls take 12.25 hours at the throttle; one per second takes 24.5 hours. These are modeled acquisition floors. Deduplication and retained receipts reduce new calls. Start with two in-flight reads and one serialized window writer in a candidate environment, measure source backoff, database I/O and production-resource headroom, and adjust before approving a production run. No provider rate limit is inferred.

For competitive reconstruction the four seasons contain 9,718 regular-season finals plus postseason games. Size each missing box, PBP/feed and Savant shard against its own inventory; a whole second acquisition of all domains would waste existing evidence. At two reads/sec, one extra endpoint per 10,000 games adds about 1.4 h of request capacity. Parsing, indexes, replay, reconciliation and source identity disputes add elapsed time outside that floor. Measure stratified shards covering playoffs, suspended games and sparse 2023 tracking. Gate production authorization on measured throughput, compressed bytes, projected DB/WAL/backup growth, resource ceilings and restore rehearsal. No defensible end-to-end conflict-resolution duration exists today.

[Domain definitions](02_BaseballOS_Source_and_Data_Coverage_Matrix.md) · [Completion packages and acceptance](07_BaseballOS_Definitive_Completion_Program.md)


The 60-scope current control used MLB's dated position codes 1 and Y and compared by MLB ID. Active and 40-man each had 665 such IDs; the legacy current membership view had those IDs plus 50 players listed at other positions in 24 clubs. Additional two-way eligibility, when separately documented, belongs in the qualified set. These are two lists of many of the same people, not 1,330 distinct pitchers. Dated official list membership also does not establish an in-season relief assignment. [Club-level SQL counts and game IDs](/Users/nikko/Documents/BaseballOS-Definitive-Audit-Evidence-2026-12-16/club-census.txt) · [Private receipt keys](/Users/nikko/Documents/BaseballOS-Definitive-Audit-Evidence-2026-12-16/cohorts.json) · [Source pilot sizes and timings](/Users/nikko/Documents/BaseballOS-Definitive-Audit-Evidence-2026-12-16/rosterpilot.json)
