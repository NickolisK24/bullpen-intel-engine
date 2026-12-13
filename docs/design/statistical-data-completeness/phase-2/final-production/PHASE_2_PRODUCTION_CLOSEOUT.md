# Phase 2 production closeout

Phase 2 is complete within the authorized source inventory and existing qualification rules. The corrected scheduled writer is live. The final operations added 10,522 qualified pitches across 324 existing appearances in 42 games. One follow-on game remains excluded by the schedule reader, and one acquired daily tracking capture remains withheld. The bulk campaign is closed.

## Production coverage

| Population | Original | After bulk acquisition | After 19 retained repairs | Final |
|---|---:|---:|---:|---:|
| Qualified thrown pitches | 136,185 | 2,121,149 | 2,126,028 | 2,136,550 |
| Appearances with complete pitch sequences | 4,158 | 62,466 | 62,610 | 62,934 |
| Games with selected pitch sequences | 465 | 8,689 | 8,708 | 8,750 |

The final population covers 99.09% of 2,156,227 official throws, 99.09% of 63,511 selected appearances and 99.17% of 8,823 games. Across 8,794 games, 63,302 appearance scopes have 554,161 structurally qualified batter rows before individual outcome withholding. All 40 reviewed holds still match the latest public-reader dispositions. Remaining pitch-detail gaps total 19,677 official throws across 577 appearances and 73 games. The register preserves the prior evidence decisions. [Season and competition census](final-official.json) · [Historical exclusions](../final-readiness/remaining-evidence.csv) · [Integrity checks](final-integrity.json)

| Official measurement | Known | Applicable population |
|---|---:|---:|
| Pitch classification / each plate coordinate | 2,135,595 | 2,136,550 throws |
| Release velocity | 2,135,592 | 2,136,550 throws |
| Spin rate / native spin direction | 2,128,979 | 2,136,550 throws |
| Extension | 2,134,406 | 2,136,550 throws |
| Both strike-zone limits / count after pitch | 2,136,550 | 2,136,550 throws |
| Exit velocity | 371,352 | 372,800 in-play throws |
| Launch angle | 371,575 | 372,800 in-play throws |

The separate historical Savant receipt population spans 372 complete dates and 1,321,088 whole-slate thrown pitches, including pitchers outside the profile population. The official and tracking counts overlap. Receipt counts preserve measurement exceptions. Native observations do not authorize normalized movement claims. [Tracking fields by year](savant-receipt-fields.json) · [Original field and source definitions](../final-readiness/ANALYTICAL_READINESS.md)

## Final historical operations

| Scope | Games projected | Selected appearances | Selected pitches | Tracking disposition |
|---|---:|---:|---:|---|
| Seven retained Ortiz games | 7 | 23 | 547 | Official replay only |
| March 25, 2026 | 0 | 0 | 0 | Three dependent requests withheld |
| April 3, 2026 | 14 | 122 | 4,142 | Daily source 77663 retained, complete-date claim withheld |
| April 23, 2026 | 9 | 77 | 2,583 | Receipt 107652, zero field exceptions |
| May 4, 2026 | 12 | 102 | 3,250 | Receipt 107678, zero field exceptions |

Official MLB pitcher 656814 received inactive application identity 1886 with no current club. Original identity 1436/682847 retained its original row. The seven projections reconciled 2,098 whole-game pitches, including all 134 Phillies throws by 656814. Those 134 remain outside PP-02 eligibility. Each projection returned the same receipt on repeat execution. All 35 new game projections and both positive daily receipts also passed repeat execution. Twelve bounded public Game Log requests checked selection, detail and pitch sequence across the Ortiz group and all three acquired dates. Response times ranged from 84 to 257 ms. [Selected production counts and public reads](public-detail.json) · [Source journal](acquisition/attempts.ndjson)

The follow-on used 35 play-by-play requests, 35 boxscores and three daily Savant requests, each retained once. Transfers totaled 10,916,172 encoded bytes and 32,697,443 decoded bytes. The four original schedule responses were reused for assessment. The 35 games recovered 9,975 of the 10,233 selected pitches in the frozen manifest. April 3 also lists postponed game 824134. Its 14 final games qualify individually. [Frozen inventory](manifest-freeze.json) · [April 3 disposition](acquisition/2026-04-03-savant.json) · [Separate bulk-campaign acquisition counts](../campaign/batter-outcome-integrity/PRODUCTION_CLOSEOUT.md)

March 25 game 823244 accounts for the remaining eight appearances and 258 pitches. Accepted schedule receipt 76146 has the original response timestamp. Failure 76145 from the same acquisition was recorded 292 ms later. Both the latest-source reader and the boxscore confirmation query order by observation time. The retained schedule body and game confirmation survive, but neither reader can use it as current evidence. The three dependent scopes were held before dispatch. Future recovery under the present contracts would require one separately approved March 25 daily schedule refresh followed by the three unused manifest scopes. The historical timestamps and both records were preserved. [Receipt ordering](march-schedule-disposition.json)

## Scheduled writer and integrity

The Render cron and database authority both identify `fe668c66a91c0fe292c9dec91a71f020a04dbd89`. The API remains at `f6a71f215b1d60dd4f56cb57a7424c7bbd7df647` and the frontend at `37c55398b55121c2f90c01f1d54d27d997d72042`. All nine hosted checks passed on the first attempt. The corrected writer rejects both the shortened official sequence and the redistributed-pitch control. Positive isolated scheduled-path replays covered regular season, postseason and a 17-game slate. Render deployed the writer from its dedicated Git branch with automatic deployment off. The existing writer completed its cycle before the exclusive database lock admitted the new revision. Schedule and role grants were preserved. [CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49047930387) · [Deployment and rollback evidence](writer-activation.json) · [Replays](release-evidence.json)

The first natural offseason execution succeeded and renewed the calendar witness. The original recovery receipt traces from edition 5890 through 38 entries to root 5849 and qualifies all 30 clubs with workload through October 28. Live competitive-season execution remains a future verification. Independent checks matched all 63,511 Phase 1 signatures across 1,101 pitchers, all eight sampled Performance selections, historical club attribution, accounts, follows, subscribers and immutable artifacts. Database checks matched the original ACLs, column privileges and row policies. There were zero active acquisition leases, held advisory locks, temporary Phase 2 policies or orphaned historical projection checkpoints at final inspection. [Final verification](final-integrity.json) · [Performance parity](performance-parity.json)

## Analytics and resources

CSW uses matched thrown pitches with known calls. Contact uses swings, with zone-specific rates restricted to swings in the corresponding supported Savant zone. Hard-hit percentage uses qualified in-play batted balls with measured exit velocity and an inclusive 95 mph threshold. Unknown eligibility or missing required measurements withhold the affected complete rate. Empty denominators are undefined. Game 775326 independently reproduced 106/313 CSW, 103/164 contact, 75/100 in-zone contact, 28/64 out-of-zone contact and 15/43 hard-hit. Decision X keeps normalized horizontal and arm-side break, vertical break with gravity and induced vertical break unavailable for public use. Provider-specific plate planes, reference trajectory, gravity treatment and arm-side scale still require independent physical verification. [Accepted denominator contracts and physical controls](../final-repairs/ANALYTICAL_VERIFICATION.md)

Physical disk use was 21.07 GB of 32 GB, leaving 10.93 GB free against the 6 GB floor. Database size grew 24,920,064 bytes during the measured final interval. Shared WAL advanced 134,306,464 bytes and database temporary-byte counters advanced 854,277,863 bytes, including ordinary synchronization and census queries. Measured operator database sockets received 111,788,473 bytes and sent 84,463,625 bytes during the final projection and acquisition programs. The shared organization meter reported 260.339 GB and $0.93 accrued egress overage, subject to posting delay. The conservative shared forecast was $14.10 through renewal against the $20 ceiling. Separate campaign billing attribution was unavailable. [Resource observations and physical disk figures](resources.json)
