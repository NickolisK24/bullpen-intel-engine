# Historical pitch evidence campaign

The frozen campaign inventory is the compressed CSV in the scale-validation closeout. Its SHA-256 is `41f9c3cf71e909f0f2f67c27e23e167fc611f17d4db78f4ffd5101509c401f28`. It contains 8,334 distinct PBP scopes, 6,869 conditional boxes and 798 daily Savant captures. Preflight found zero received candidate fetches for these exact scopes. Legacy sources and later receipts must still be consulted at execution. [Inventory](../scale-validation/remaining-requests.csv.gz)

## Before acquisition

63,511 competitive appearance identities have 2,156,227 known official throws. Qualified detail covers 143,590 throws for 4,378 appearances in 488 games. The batter reader population contains 10,440 identified sequences and 90,561 ordered batter records. The local census uses the frozen PP-02 appearance keys, current marker hashes, official pitching counts, same-side pitcher identity and per-field counts. Independent readback reproduced the complete Phase 1 signature. [Census by season and competition](BEFORE.json)

The production physical gauge was 16.27 GB used of 32 GB. The organization reported uncached egress of 213.613 of 250 GB in the November 15–December 15 cycle, including 112.23 GB for the production project. Current reported uncached egress overage was zero. Existing allocated disk incurred organization-wide charges; these predate this campaign. No project or billing setting was changed.

## Retained-evidence rehearsal

The retained final box (47059) and PBP (47062) identify Zach Penrod, MLB 683068, seven pitches and three opponent PAs. The application directory and archived public key map contained no matching identity. The completed-game identity resolver admitted an inactive, roster-unverified pitcher with no current team in isolated PostgreSQL. The full-slate historical projector reconciled 1,143 throws for 2024-09-23 and 3,647 for 2026-03-29. Savant ordinals 2–6 matched official ordinals 1–5 in game 747150 PA 17; ordinals 2–4 matched 1–3 in 822837 PA 41; ordinals 3–5 matched 2–4 in 824215 PA 7. Source ordinals were preserved. Regression checks exercised mismatched calls, changed ownership, duplicates and omissions.

An isolated operator process exited abruptly after database-level permission activation. A fresh projector transaction could update zero protected rows. Independent cleanup revoked the temporary grants, removed the target policy and reproduced the original catalog. Production inspection found zero such policies, zero protected column privileges, zero historical projection starts without a matching completion receipt and zero running acquisition leases. Eight pending historical roster jobs are outside this campaign. A signed recovery check verified root 5849 through edition 5879. Account and immutable artifact digests matched.

## Financial safeguard

Bulk-acquisition dispatch is paused before the first provider request. The shared usage page reported 36.387 GB of uncached allowance available, already including the production project's usage. Its daily egress chart showed 12.715, 10.574 and 9.812 GB for December 8, 9 and 10. The daily chart includes cached traffic. Cached egress was 0.544 GB across the billing cycle. These daily values combine ordinary traffic and historical work across projects, so they cannot be attributed to the scheduled writer alone.

For a four-day planning horizon, even the lowest of those days implies about 39.25 GB before adding the scale-validation forecast of 8–16 GB of logical campaign reads. If those reads are billed uncached, preserving the current allowance requires background usage to fall to about 5.10–7.10 GB/day. Traffic may decline and logical transfer may differ from billed transfer. This is a material exposure against the zero-additional-spending boundary. No campaign egress overage was observed. This pause applies to provider acquisition and the associated projection workload. Gate 1 uses the previously retained evidence.

Resume against the same frozen digest once refreshed usage establishes room for background demand and the next campaign segment. The dashboard lists December 15 as the billing-cycle boundary. Refresh actual usage, physical disk, source receipts, grants, leases, writer authority and signed recovery before dispatch. Previously retained requests always bypass HTTP. Keep changed or contradictory source identities in the withheld register. The existing scope authorization remains sufficient when the cost safeguard clears.

## Resumption under the revised egress authorization

The live organization billing page showed Pro with Spend Cap disabled and a cycle ending December 15. Uncached egress was 213.613 GB of 250 GB. No owner action was required. At $0.09 per GB, billing every GB of the estimated 8–16 GB of campaign reads would add $0.72–$1.44. A conservative shared scenario reserves five days at 12.715 GB/day, 16 GB for campaign reads and 1 GB of additional checkpoint margin. It projects $3.98 shared overage after the 36.387 GB remaining allowance. This includes other projects and any earlier historical work in the observed traffic. Refresh both the shared usage and the execution forecast at boundaries. The campaign spending ceiling is $10. [Supabase egress pricing](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

The first six-game checkpoint retained 12 responses. Games 744870 and 745928 reconciled across 17 recorded arms, 160 plate appearances and 638 pitches. Eight sampled Game Log requests succeeded. Eight missing pitcher identities prevented four other games and the full-date Savant claim from qualifying. The projector also refused to insert dead-letter diagnostics under its existing grants. Those failures are recorded in the local withheld register. The post-check matched all 63,511 Phase 1 input signatures and the signed recovery proof. [Verification](verified/2024-04-04.json)

Four checkpoints are durably recorded. The closeout covers all 63 retained responses, 24 independently qualified games and the technical hold on complete-date qualification. [Campaign resumption report](RESUMPTION_REPORT.md)

The retained-evidence replay recovered all eight withheld games. All 32 games now serve official detail. The March 28, 2025 daily Savant scope qualified. The matcher failed independent cross-source negative controls on two dates. Bulk dispatch is paused before the next checkpoint. [Reconciliation evidence and decision](reconciliation/REPORT.md)

## Savant measurement agreement and two resumed checkpoints

Released independent pitch-identity and measurement checks at `2935212e76d38bbf4291cbf22a2ee1da80d9872d` including explicit batter-timeout handling. All four held or review-targeted Savant dates passed, and six prior receipts were superseded. Two resumed checkpoints added 4,867 qualified pitches. The frozen campaign now covers 51 games with 13,551 added qualified pitches. All six acquired daily scopes reconcile. Bulk dispatch paused at the shared organization egress forecast, with 15,900 scopes pending. [Production and financial report](matcher-integrity/REPORT.md)

### September 2024 milestone under the $20 total authorization

The September 9, 12 and 16 slates added 27 officially reconciled games, 219 selected pitcher appearances, 7,369 thrown pitches and 1,883 public batter rows. The independent production census found 164,740 qualified pitches, 4,998 pitch sequences and 11,060 batter sequences across the existing 63,511 appearances. All 53 new requests were retained. September 12 qualified as a complete Savant date. September 9 and 16 retained their daily sources for the unmapped automatic-ball and pitchout descriptions. Official Game Log verification passed for all 27 games. The closing checks verified Phase 1 signatures, the signed publication chain, account continuity and restored database permissions. [Milestone evidence](continued-execution/september-milestone/population.json)

### April 2025 milestone and bulk dispatch hold

The April 3, 14 and 24 slates added 24 games, 180 selected pitcher appearances, 6,742 official pitches and 1,694 public batter rows. April 3 and 14 earned full daily receipts. The same unmapped pitchout that withheld September 16 also withheld April 24. All official games in both affected seasons passed independent readback. Bulk dispatch stopped after the recurring cross-season rejection. [Production report and scope counts](continued-execution/REPORT.md)

### Call registry release and May 2025

All three retained dates passed the corrected matcher and idempotent production replay. Sixteen hundredths of a GB of additional shared usage since the prior reading left the conservative forecast at $10.40. The May 8 bulk checkpoint then added nine official games, 68 profile appearances and 2,636 profile pitches. Receipt 102558 reconciled the complete Savant date against 2,658 thrown pitches and excluded 11 automatic calls. At this boundary the campaign had served 111 games, qualified 13 Savant dates and retained 218 distinct provider scopes. [Release verification](call-registry/REPORT.md) · [May 8 receipt](continued-execution/2025-05-08-receipts.json)

### Checkpoints through 2025-06-30

Production reconciled 187,949 selected pitches across 5,640 appearances in 648 games. 11,702 appearances had qualified batter sequences. The matched Phase 1 population remained 63,511. [Population and measurements](continued-execution/registered-through-2025-06-30/population.json) · [Signed recovery](continued-execution/registered-through-2025-06-30/recovery.txt) · [Permission checks](continued-execution/registered-through-2025-06-30/security.txt)

### Checkpoints through 2025-07-07

Production reconciled 193,589 selected pitches across 5,795 appearances in 668 games. 11,857 appearances had qualified batter sequences. The matched Phase 1 population remained 63,511. [Population and measurements](continued-execution/registered-through-2025-07-07/population.json) · [Signed recovery](continued-execution/registered-through-2025-07-07/recovery.txt) · [Permission checks](continued-execution/registered-through-2025-07-07/security.txt)

### Checkpoints through 2025-08-21

Production verified 198,259 selected pitches in 5,931 appearances across 684 games. 11,993 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-08-21/population.json) · [Signed recovery](continued-execution/registered-through-2025-08-21/recovery.txt) · [Database security](continued-execution/registered-through-2025-08-21/security.txt)

### Checkpoints through 2025-09-18

Production verified 208,085 selected pitches in 6,208 appearances across 718 games. 12,270 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-09-18/population.json) · [Signed recovery](continued-execution/registered-through-2025-09-18/recovery.txt) · [Database security](continued-execution/registered-through-2025-09-18/security.txt)

### Checkpoints through 2026-04-27

Production verified 221,428 selected pitches in 6,574 appearances across 762 games. 12,636 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-04-27/population.json) · [Signed recovery](continued-execution/registered-through-2026-04-27/recovery.txt) · [Database security](continued-execution/registered-through-2026-04-27/security.txt)

### Checkpoints through 2026-05-28

Production verified 229,978 selected pitches in 6,828 appearances across 791 games. 12,890 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-05-28/population.json) · [Signed recovery](continued-execution/registered-through-2026-05-28/recovery.txt) · [Database security](continued-execution/registered-through-2026-05-28/security.txt)

### Checkpoints through 2026-06-15

Production verified 240,740 selected pitches in 7,141 appearances across 827 games. 13,203 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-06-15/population.json) · [Signed recovery](continued-execution/registered-through-2026-06-15/recovery.txt) · [Database security](continued-execution/registered-through-2026-06-15/security.txt)

### Checkpoints through 2026-07-02

Production verified 243,451 selected pitches in 7,227 appearances across 836 games. 13,289 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-07-02/population.json) · [Signed recovery](continued-execution/registered-through-2026-07-02/recovery.txt) · [Database security](continued-execution/registered-through-2026-07-02/security.txt)

### Checkpoints through 2024-05-29

Production verified 259,670 selected pitches in 7,684 appearances across 897 games. 13,746 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-05-29/population.json) · [Signed recovery](continued-execution/registered-through-2024-05-29/recovery.txt) · [Database security](continued-execution/registered-through-2024-05-29/security.txt)

May 29, 2024 had 16 games. Two eight-game production checkpoints served the official Game Log evidence. One daily Savant request covered both partitions. A read-only replay of the two committed game receipts reconciled 4,733 thrown pitches and excluded ten automatic events. Release speed agreed on all 4,733 throws. One pitch classification was withheld. The whole-date verification is recorded separately from a single public daily projection receipt. [Whole-date comparison](continued-execution/2024-05-29-whole-date.json) · [Isolated partition control](call-registry/partition-rehearsal.json)

### Checkpoints through 2024-06-28

Production verified 289,168 selected pitches in 8,548 appearances across 1,013 games. 14,610 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-06-28/population.json) · [Signed recovery](continued-execution/registered-through-2024-06-28/recovery.txt) · [Database security](continued-execution/registered-through-2024-06-28/security.txt)

### Checkpoints through 2024-07-31

Production verified 316,700 selected pitches in 9,331 appearances across 1,116 games. 15,393 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-07-31/population.json) · [Signed recovery](continued-execution/registered-through-2024-07-31/recovery.txt) · [Database security](continued-execution/registered-through-2024-07-31/security.txt)

### Daily Savant scopes with previously processed games

The frozen inventory includes 55 dates with a daily Savant scope and no new play-by-play scope. Seven dates had a processing marker with a source sequence for every game. Checking the retained evidence for all 56 games on those seven dates established one complete set of official source bindings, for game 823440 on July 16, 2026. The other 55 games had retained boxscores and lacked a qualified play-by-play response at the endpoint required by the historical reader. Their existing marker sequence alone cannot establish that relationship. This check made zero provider requests. [Date screening](call-registry/daily-only-preflight.json) · [Game-level source results](call-registry/daily-only-source-check.json)

Game 823440 subsequently qualified on receipt 102858. One frozen daily Savant request reconciled all 258 thrown pitches, including exact classification and release-speed agreement on all 258. Four automatic calls were excluded. Replay returned receipt 102858 again. All eight existing pitching lines retained their preimages, and the public ledger, detail, pitch sequence and batter sequence responded successfully. The official boxscore and play-by-play were reused. [Daily review](continued-execution/2026-07-16-existing-game-daily.json) · [Public checks](continued-execution/2026-07-16-savant-only/public.json) · [Restored security state](continued-execution/2026-07-16-savant-only/security-after.txt)

The full check covered all 467 scheduled games on the 55 daily-only dates, including games without a qualified processing marker. July 16 was the only complete slate with both official source families available. Across the other 54 dates, the historical reader lacked a qualified play-by-play response for 466 games and a boxscore for one game. Those daily requests remain unexecuted. The pending inventory identifies them separately until their source dependencies change. [Official scope inventory](call-registry/daily-only-official-inventory.json)

### Checkpoints through 2024-08-31

Production verified 362,795 selected pitches in 10,675 appearances across 1,288 games. 16,737 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-08-31/population.json) · [Signed recovery](continued-execution/registered-through-2024-08-31/recovery.txt) · [Database security](continued-execution/registered-through-2024-08-31/security.txt)

### Checkpoints through 2024-09-28

Production verified 436,112 selected pitches in 12,889 appearances across 1,550 games. 18,951 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-09-28/population.json) · [Signed recovery](continued-execution/registered-through-2024-09-28/recovery.txt) · [Database security](continued-execution/registered-through-2024-09-28/security.txt)

### Checkpoints through 2024-10-28

Production verified 437,517 selected pitches in 12,945 appearances across 1,556 games. 19,007 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-10-28/population.json) · [Signed recovery](continued-execution/registered-through-2024-10-28/recovery.txt) · [Database security](continued-execution/registered-through-2024-10-28/security.txt)

### Checkpoints through 2025-03-29

Production verified 441,736 selected pitches in 13,078 appearances across 1,571 games. 19,140 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-03-29/population.json) · [Signed recovery](continued-execution/registered-through-2025-03-29/recovery.txt) · [Database security](continued-execution/registered-through-2025-03-29/security.txt)

### Checkpoints through 2025-04-30

Production verified 478,080 selected pitches in 14,133 appearances across 1,699 games. 20,195 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-04-30/population.json) · [Signed recovery](continued-execution/registered-through-2025-04-30/recovery.txt) · [Database security](continued-execution/registered-through-2025-04-30/security.txt)

### Checkpoints through 2025-05-31

Production verified 549,126 selected pitches in 16,173 appearances across 1,948 games. 22,235 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-05-31/population.json) · [Signed recovery](continued-execution/registered-through-2025-05-31/recovery.txt) · [Database security](continued-execution/registered-through-2025-05-31/security.txt)

### Checkpoints through 2025-06-29

Production verified 607,985 selected pitches in 17,871 appearances across 2,155 games. 23,933 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-06-29/population.json) · [Signed recovery](continued-execution/registered-through-2025-06-29/recovery.txt) · [Database security](continued-execution/registered-through-2025-06-29/security.txt)

### Checkpoints through 2025-07-30

Production verified 663,845 selected pitches in 19,516 appearances across 2,351 games. 25,578 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-07-30/population.json) · [Signed recovery](continued-execution/registered-through-2025-07-30/recovery.txt) · [Database security](continued-execution/registered-through-2025-07-30/security.txt)

### Checkpoints through 2025-08-31

Production verified 758,754 selected pitches in 22,263 appearances across 2,678 games. 28,325 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-08-31/population.json) · [Signed recovery](continued-execution/registered-through-2025-08-31/recovery.txt) · [Database security](continued-execution/registered-through-2025-08-31/security.txt)

The August census reconciles to the campaign baseline. The initial 143,590 qualified pitches, 230 selected pitches recovered from retained evidence for game 744885 before bulk acquisition, and 614,934 pitches added by bulk checkpoints total 758,754. The corresponding game counts are 488, one and 2,189. [Retained-evidence correction](PRODUCTION_REPORT.md) · [Bulk checkpoint totals](continued-execution/registered-through-2025-08-31/resource-snapshot.json)

### Checkpoints through 2025-09-28

Production verified 856,530 selected pitches in 25,242 appearances across 3,015 games. 31,304 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-09-28/population.json) · [Signed recovery](continued-execution/registered-through-2025-09-28/recovery.txt) · [Database security](continued-execution/registered-through-2025-09-28/security.txt)

### Checkpoints through 2026-03-31

Production verified 872,915 selected pitches in 25,730 appearances across 3,070 games. 31,792 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-03-31/population.json) · [Signed recovery](continued-execution/registered-through-2026-03-31/recovery.txt) · [Database security](continued-execution/registered-through-2026-03-31/security.txt)

### Checkpoints through 2026-04-30

Production verified 955,402 selected pitches in 28,083 appearances across 3,348 games. 34,145 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-04-30/population.json) · [Signed recovery](continued-execution/registered-through-2026-04-30/recovery.txt) · [Database security](continued-execution/registered-through-2026-04-30/security.txt)

### Checkpoints through 2026-05-31

Production verified 1,044,170 selected pitches in 30,639 appearances across 3,654 games. 36,701 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-05-31/population.json) · [Signed recovery](continued-execution/registered-through-2026-05-31/recovery.txt) · [Database security](continued-execution/registered-through-2026-05-31/security.txt)

### Checkpoints through 2026-06-30

Production verified 1,114,104 selected pitches in 32,652 appearances across 3,891 games. 38,714 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-06-30/population.json) · [Signed recovery](continued-execution/registered-through-2026-06-30/recovery.txt) · [Database security](continued-execution/registered-through-2026-06-30/security.txt)

### July 6 checkpoint recovery

Eight games reconciled to 2,437 official pitches under the original receipt. A retained-only replay restored the local progress record. Independent security, publication, appearance and recovery checks passed. [Recovery report](call-registry/guarded-checkpoint-2026-07-06/REPORT.md)

### Checkpoints through 2026-07-30

Production verified 1,128,917 selected pitches in 33,071 appearances across 3,941 games. 38,939 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-07-30/population.json) · [Signed recovery](continued-execution/registered-through-2026-07-30/recovery.txt) · [Database security](continued-execution/registered-through-2026-07-30/security.txt)

### Checkpoints through 2026-08-24

Production verified 1,141,817 selected pitches in 33,418 appearances across 3,984 games. 38,939 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-08-24/population.json) · [Signed recovery](continued-execution/registered-through-2026-08-24/recovery.txt) · [Database security](continued-execution/registered-through-2026-08-24/security.txt)

### Checkpoints through 2026-06-23

Production verified 1,145,683 selected pitches in 33,526 appearances across 3,997 games. 38,939 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-06-23/population.json) · [Signed recovery](continued-execution/registered-through-2026-06-23/recovery.txt) · [Database security](continued-execution/registered-through-2026-06-23/security.txt)

### Public batter-outcome verification hold

Dispatch stopped at checkpoint 292. Seven live batter sequences still positively reported an outcome that disagrees with newly retained official evidence. The production pitch census reached 1,162,662 across 34,024 appearances. [Reproductions, pending inventory and decision](call-registry/public-outcome-hold/REPORT.md)

### Checkpoints through 2026-07-31

Production verified 1,206,670 selected pitches in 35,300 appearances across 4,206 games. 38,939 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-07-31/population.json) · [Signed recovery](continued-execution/registered-through-2026-07-31/recovery.txt) · [Database security](continued-execution/registered-through-2026-07-31/security.txt)

### Checkpoints through 2026-08-26

Production verified 1,292,446 selected pitches in 37,835 appearances across 4,497 games. 38,939 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-08-26/population.json) · [Signed recovery](continued-execution/registered-through-2026-08-26/recovery.txt) · [Database security](continued-execution/registered-through-2026-08-26/security.txt)

### Checkpoints through 2023-04-27

Production verified 1,299,067 selected pitches in 38,080 appearances across 4,636 games. 39,184 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-04-27/population.json) · [Signed recovery](continued-execution/registered-through-2023-04-27/recovery.txt) · [Database security](continued-execution/registered-through-2023-04-27/security.txt)

### Checkpoints through 2023-05-30

Production verified 1,310,219 selected pitches in 38,484 appearances across 4,829 games. 39,588 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-05-30/population.json) · [Signed recovery](continued-execution/registered-through-2023-05-30/recovery.txt) · [Database security](continued-execution/registered-through-2023-05-30/security.txt)

### Checkpoints through 2023-06-30

Production verified 1,320,667 selected pitches in 38,850 appearances across 4,995 games. 39,954 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-06-30/population.json) · [Signed recovery](continued-execution/registered-through-2023-06-30/recovery.txt) · [Database security](continued-execution/registered-through-2023-06-30/security.txt)

### Checkpoints through 2023-07-31

Production verified 1,331,639 selected pitches in 39,285 appearances across 5,191 games. 40,389 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-07-31/population.json) · [Signed recovery](continued-execution/registered-through-2023-07-31/recovery.txt) · [Database security](continued-execution/registered-through-2023-07-31/security.txt)

### Checkpoints through 2023-08-30

Production verified 1,345,929 selected pitches in 39,811 appearances across 5,397 games. 40,915 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-08-30/population.json) · [Signed recovery](continued-execution/registered-through-2023-08-30/recovery.txt) · [Database security](continued-execution/registered-through-2023-08-30/security.txt)

### Checkpoints through 2023-09-30

Production verified 1,360,192 selected pitches in 40,373 appearances across 5,612 games. 41,477 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-09-30/population.json) · [Signed recovery](continued-execution/registered-through-2023-09-30/recovery.txt) · [Database security](continued-execution/registered-through-2023-09-30/security.txt)

### Checkpoints through 2024-03-29

Production verified 1,362,681 selected pitches in 40,439 appearances across 5,622 games. 41,543 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-03-29/population.json) · [Signed recovery](continued-execution/registered-through-2024-03-29/recovery.txt) · [Database security](continued-execution/registered-through-2024-03-29/security.txt)

### Checkpoints through 2024-04-25

Production verified 1,366,182 selected pitches in 40,543 appearances across 5,637 games. 41,647 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-04-25/population.json) · [Signed recovery](continued-execution/registered-through-2024-04-25/recovery.txt) · [Database security](continued-execution/registered-through-2024-04-25/security.txt)

### Checkpoints through 2024-05-30

Production verified 1,380,450 selected pitches in 40,950 appearances across 5,692 games. 42,054 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-05-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-05-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-05-30/security.txt)

### Checkpoints through 2024-06-27

Production verified 1,391,995 selected pitches in 41,270 appearances across 5,735 games. 42,374 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-06-27/population.json) · [Signed recovery](continued-execution/registered-through-2024-06-27/recovery.txt) · [Database security](continued-execution/registered-through-2024-06-27/security.txt)

### Checkpoints through 2024-07-25

Production verified 1,395,794 selected pitches in 41,380 appearances across 5,750 games. 42,484 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-07-25/population.json) · [Signed recovery](continued-execution/registered-through-2024-07-25/recovery.txt) · [Database security](continued-execution/registered-through-2024-07-25/security.txt)

### Checkpoints through 2024-08-22

Production verified 1,404,660 selected pitches in 41,624 appearances across 5,782 games. 42,728 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-08-22/population.json) · [Signed recovery](continued-execution/registered-through-2024-08-22/recovery.txt) · [Database security](continued-execution/registered-through-2024-08-22/security.txt)

### Checkpoints through 2024-09-26

Production verified 1,409,603 selected pitches in 41,780 appearances across 5,800 games. 42,884 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-09-26/population.json) · [Signed recovery](continued-execution/registered-through-2024-09-26/recovery.txt) · [Database security](continued-execution/registered-through-2024-09-26/security.txt)

### Checkpoints through 2025-04-28

Production verified 1,418,680 selected pitches in 42,032 appearances across 5,832 games. 43,136 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-04-28/population.json) · [Signed recovery](continued-execution/registered-through-2025-04-28/recovery.txt) · [Database security](continued-execution/registered-through-2025-04-28/security.txt)

### Checkpoints through 2025-05-29

Production verified 1,426,862 selected pitches in 42,271 appearances across 5,860 games. 43,375 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-05-29/population.json) · [Signed recovery](continued-execution/registered-through-2025-05-29/recovery.txt) · [Database security](continued-execution/registered-through-2025-05-29/security.txt)

### Checkpoints through 2025-06-12

Production verified 1,428,835 selected pitches in 42,324 appearances across 5,867 games. 43,428 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-06-12/population.json) · [Signed recovery](continued-execution/registered-through-2025-06-12/recovery.txt) · [Database security](continued-execution/registered-through-2025-06-12/security.txt)

### Checkpoints through 2025-07-24

Production verified 1,433,027 selected pitches in 42,440 appearances across 5,882 games. 43,544 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-07-24/population.json) · [Signed recovery](continued-execution/registered-through-2025-07-24/recovery.txt) · [Database security](continued-execution/registered-through-2025-07-24/security.txt)

### Checkpoints through 2025-08-28

Production verified 1,435,236 selected pitches in 42,502 appearances across 5,890 games. 43,606 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-08-28/population.json) · [Signed recovery](continued-execution/registered-through-2025-08-28/recovery.txt) · [Database security](continued-execution/registered-through-2025-08-28/security.txt)

### Checkpoints through 2026-06-18

Production verified 1,439,572 selected pitches in 42,619 appearances across 5,905 games. 43,723 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-06-18/population.json) · [Signed recovery](continued-execution/registered-through-2026-06-18/recovery.txt) · [Database security](continued-execution/registered-through-2026-06-18/security.txt)

### Checkpoints through 2023-03-31

Production verified 1,440,405 selected pitches in 42,651 appearances across 5,921 games. 43,755 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-03-31/population.json) · [Signed recovery](continued-execution/registered-through-2023-03-31/recovery.txt) · [Database security](continued-execution/registered-through-2023-03-31/security.txt)

### Checkpoints through 2023-04-30

Production verified 1,445,467 selected pitches in 42,846 appearances across 6,031 games. 43,950 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-04-30/population.json) · [Signed recovery](continued-execution/registered-through-2023-04-30/recovery.txt) · [Database security](continued-execution/registered-through-2023-04-30/security.txt)

### Checkpoints through 2023-05-31

Production verified 1,448,462 selected pitches in 42,960 appearances across 6,092 games. 44,064 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-05-31/population.json) · [Signed recovery](continued-execution/registered-through-2023-05-31/recovery.txt) · [Database security](continued-execution/registered-through-2023-05-31/security.txt)

### Checkpoints through 2023-06-26

Production verified 1,451,806 selected pitches in 43,078 appearances across 6,150 games. 44,182 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-06-26/population.json) · [Signed recovery](continued-execution/registered-through-2023-06-26/recovery.txt) · [Database security](continued-execution/registered-through-2023-06-26/security.txt)

### Checkpoints through 2023-07-27

Production verified 1,453,300 selected pitches in 43,130 appearances across 6,173 games. 44,234 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-07-27/population.json) · [Signed recovery](continued-execution/registered-through-2023-07-27/recovery.txt) · [Database security](continued-execution/registered-through-2023-07-27/security.txt)

### Checkpoints through 2023-08-31

Production verified 1,454,466 selected pitches in 43,177 appearances across 6,191 games. 44,281 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-08-31/population.json) · [Signed recovery](continued-execution/registered-through-2023-08-31/recovery.txt) · [Database security](continued-execution/registered-through-2023-08-31/security.txt)

### Checkpoints through 2023-09-25

Production verified 1,454,822 selected pitches in 43,195 appearances across 6,198 games. 44,299 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-09-25/population.json) · [Signed recovery](continued-execution/registered-through-2023-09-25/recovery.txt) · [Database security](continued-execution/registered-through-2023-09-25/security.txt)

### Checkpoints through 2023-10-01

Production verified 1,455,207 selected pitches in 43,216 appearances across 6,209 games. 44,320 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2023-10-01/population.json) · [Signed recovery](continued-execution/registered-through-2023-10-01/recovery.txt) · [Database security](continued-execution/registered-through-2023-10-01/security.txt)

### Checkpoints through 2024-03-31

Production verified 1,466,872 selected pitches in 43,569 appearances across 6,253 games. 44,673 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-03-31/population.json) · [Signed recovery](continued-execution/registered-through-2024-03-31/recovery.txt) · [Database security](continued-execution/registered-through-2024-03-31/security.txt)

### Checkpoints through 2024-04-30

Production verified 1,560,382 selected pitches in 46,150 appearances across 6,625 games. 47,254 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-04-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-04-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-04-30/security.txt)

### Checkpoints through 2024-05-31

Production verified 1,635,202 selected pitches in 48,261 appearances across 6,917 games. 49,365 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-05-31/population.json) · [Signed recovery](continued-execution/registered-through-2024-05-31/recovery.txt) · [Database security](continued-execution/registered-through-2024-05-31/security.txt)

### Checkpoints through 2024-06-30

Production verified 1,696,379 selected pitches in 50,031 appearances across 7,147 games. 51,135 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-06-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-06-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-06-30/security.txt)

### Checkpoints through 2024-07-30

Production verified 1,762,357 selected pitches in 51,924 appearances across 7,394 games. 53,028 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-07-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-07-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-07-30/security.txt)

### Checkpoints through 2024-08-28

Production verified 1,813,333 selected pitches in 53,402 appearances across 7,580 games. 54,506 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-08-28/population.json) · [Signed recovery](continued-execution/registered-through-2024-08-28/recovery.txt) · [Database security](continued-execution/registered-through-2024-08-28/security.txt)

### Checkpoints through 2024-09-30

Production verified 1,833,347 selected pitches in 54,010 appearances across 7,653 games. 55,114 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-09-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-09-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-09-30/security.txt)

### Checkpoints through 2024-10-30

Production verified 1,837,805 selected pitches in 54,202 appearances across 7,680 games. 55,306 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2024-10-30/population.json) · [Signed recovery](continued-execution/registered-through-2024-10-30/recovery.txt) · [Database security](continued-execution/registered-through-2024-10-30/security.txt)

### Checkpoints through 2025-03-31

Production verified 1,849,894 selected pitches in 54,559 appearances across 7,722 games. 55,663 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-03-31/population.json) · [Signed recovery](continued-execution/registered-through-2025-03-31/recovery.txt) · [Database security](continued-execution/registered-through-2025-03-31/security.txt)

### Checkpoints through 2025-04-29

Production verified 1,907,577 selected pitches in 56,214 appearances across 7,926 games. 57,318 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-04-29/population.json) · [Signed recovery](continued-execution/registered-through-2025-04-29/recovery.txt) · [Database security](continued-execution/registered-through-2025-04-29/security.txt)

### Checkpoints through 2025-05-28

Production verified 1,942,762 selected pitches in 57,262 appearances across 8,048 games. 58,366 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-05-28/population.json) · [Signed recovery](continued-execution/registered-through-2025-05-28/recovery.txt) · [Database security](continued-execution/registered-through-2025-05-28/security.txt)

### Checkpoints through 2025-06-22

Production verified 1,980,058 selected pitches in 58,368 appearances across 8,178 games. 59,472 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-06-22/population.json) · [Signed recovery](continued-execution/registered-through-2025-06-22/recovery.txt) · [Database security](continued-execution/registered-through-2025-06-22/security.txt)

### Checkpoints through 2025-07-27

Production verified 2,017,591 selected pitches in 59,455 appearances across 8,310 games. 60,559 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-07-27/population.json) · [Signed recovery](continued-execution/registered-through-2025-07-27/recovery.txt) · [Database security](continued-execution/registered-through-2025-07-27/security.txt)

### Checkpoints through 2025-08-18

Production verified 2,036,656 selected pitches in 59,985 appearances across 8,377 games. 61,089 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-08-18/population.json) · [Signed recovery](continued-execution/registered-through-2025-08-18/recovery.txt) · [Database security](continued-execution/registered-through-2025-08-18/security.txt)

### Checkpoints through 2025-09-30

Production verified 2,037,382 selected pitches in 60,010 appearances across 8,380 games. 61,114 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-09-30/population.json) · [Signed recovery](continued-execution/registered-through-2025-09-30/recovery.txt) · [Database security](continued-execution/registered-through-2025-09-30/security.txt)

### Checkpoints through 2025-10-31

Production verified 2,040,292 selected pitches in 60,135 appearances across 8,412 games. 61,239 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-10-31/population.json) · [Signed recovery](continued-execution/registered-through-2025-10-31/recovery.txt) · [Database security](continued-execution/registered-through-2025-10-31/security.txt)

### Checkpoints through 2025-11-01

Production verified 2,040,378 selected pitches in 60,139 appearances across 8,413 games. 61,243 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2025-11-01/population.json) · [Signed recovery](continued-execution/registered-through-2025-11-01/recovery.txt) · [Database security](continued-execution/registered-through-2025-11-01/security.txt)

### Checkpoints through 2026-04-29

Production verified 2,053,810 selected pitches in 60,525 appearances across 8,457 games. 61,629 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-04-29/population.json) · [Signed recovery](continued-execution/registered-through-2026-04-29/recovery.txt) · [Database security](continued-execution/registered-through-2026-04-29/security.txt)

### Checkpoints through 2026-05-24

Production verified 2,073,457 selected pitches in 61,073 appearances across 8,525 games. 62,177 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-05-24/population.json) · [Signed recovery](continued-execution/registered-through-2026-05-24/recovery.txt) · [Database security](continued-execution/registered-through-2026-05-24/security.txt)

### Checkpoints through 2026-06-25

Production verified 2,098,976 selected pitches in 61,810 appearances across 8,614 games. 62,844 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-06-25/population.json) · [Signed recovery](continued-execution/registered-through-2026-06-25/recovery.txt) · [Database security](continued-execution/registered-through-2026-06-25/security.txt)

### Checkpoints through 2026-07-28

Production verified 2,121,149 selected pitches in 62,466 appearances across 8,689 games. 62,844 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-07-28/population.json) · [Signed recovery](continued-execution/registered-through-2026-07-28/recovery.txt) · [Database security](continued-execution/registered-through-2026-07-28/security.txt)

### Checkpoints through 2026-04-23

Production verified 2,121,149 selected pitches in 62,466 appearances across 8,689 games. 62,844 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-04-23/population.json) · [Signed recovery](continued-execution/registered-through-2026-04-23/recovery.txt) · [Database security](continued-execution/registered-through-2026-04-23/security.txt)

### Checkpoints through 2026-03-25

Production verified 2,121,149 selected pitches in 62,466 appearances across 8,689 games. 62,844 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-03-25/population.json) · [Signed recovery](continued-execution/registered-through-2026-03-25/recovery.txt) · [Database security](continued-execution/registered-through-2026-03-25/security.txt)

### Checkpoints through 2026-04-03

Production verified 2,121,149 selected pitches in 62,466 appearances across 8,689 games. 62,844 appearances had qualified batter sequences. All 63,511 Phase 1 signatures matched. [Measurement coverage](continued-execution/registered-through-2026-04-03/population.json) · [Signed recovery](continued-execution/registered-through-2026-04-03/recovery.txt) · [Database security](continued-execution/registered-through-2026-04-03/security.txt)

### Frozen inventory closeout

All 8,334 game targets were adjudicated in 783 checkpoints. Production verified 2,121,149 qualified pitches across 62,466 appearances. The [production closeout](batter-outcome-integrity/PRODUCTION_CLOSEOUT.md) records the public batter correction, 434 unrequested scopes, final costs and integrity evidence.
