# Independent regular-season FIP calibration

**Recommendation:** approve the isolated FIP reader and Performance UI for a separate API-first release. The four seasons pass the league, game-side, event and pitcher controls. Production remains on the accepted barrel release. Phase 3 remains open.

The information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at "www.retrosheet.org".

## League reference

| Season | Games | Outs | Individual ER | HR | BB including IBB | IBB | HBP | K | Exact constant |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 2023 | 2430 | 129262 | 20738 | 5868 | 15819 | 474 | 2112 | 41843 | 420753/129262 |
| 2024 | 2429 | 129349 | 19541 | 5453 | 14929 | 509 | 2020 | 41197 | 409581/129349 |
| 2025 | 2430 | 129225 | 19903 | 5650 | 15379 | 556 | 1928 | 40645 | 135046/43075 |
| 2026 | 2429 | 129239 | 19997 | 5575 | 16337 | 545 | 2118 | 40700 | 400599/129239 |

Every season contains 30 clubs and two distinct defensive sides per completed regular-season game. Game IDs distinguish doubleheaders. Reconciled game results use the original game identity across suspensions. Game metadata, offensive runs, pitcher lines, side totals, opposing batting components, defensive putouts and event-level outs reconciled. All clubs played 162 in 2023 and 2025. Cleveland and Houston played 161 in 2024, Baltimore and the Yankees 161 in 2026. These are three representations within one independently sourced archive, not three independent providers.

Individual-pitcher ERA sets the calibration target. The team ER totals were 20,710, 19,508, 19,869 and 19,966. Individual ER exceeded them by 28, 33, 34 and 31. On the play stream, team ER plus the separately marked team-unearned charges exactly reproduced the individual totals. Retrosheet's official-variant and uncertainty rows were neither required nor stacked. All counted inputs were explicit. The second calculation on 100% of regular-season games reproduced all four exact fractions. Rounded independently to three places they equal the previously observed published comparisons 3.255, 3.166, 3.135 and 3.100. The published numbers were never calculation inputs. [Game-side audit](season-evidence.json) · [Event reconstruction](event-check.json) · [Dictionary](https://www.retrosheet.org/downloads/csvcontents.html)

## Acquisition receipt

Four HTTP GETs returned four seasonal archives from the December 11, 2026 Retrosheet release. All ZIP CRCs passed. Total compressed bytes: 39,950,212. The local copies and response headers are in the operator's Developer/retrosheet-fip-isolated directory. No archive was imported into production. The full URL, acquisition start (UTC), HTTP date, ETag and Last-Modified are recorded in the game-side audit.

| Season | Bytes | SHA-256 |
|---|---:|---|
| 2023 | 9994459 | `d343e44aedd1c95688af7d9fe038bd0d445d6569f3e7efc092062fd1d40d3e5c` |
| 2024 | 9934847 | `fd0a2b6bc16a2b8e54d45e854420467702bdefde92ef75a316be9364e2c2e832` |
| 2025 | 9998791 | `8db919905fc3ac8b5c602547107e250b0d593be6d8a2dc6c4a17e62bdb0fad92` |
| 2026 | 10022115 | `6d63c69145d9bb09c61299c18c2db3b14d8bb9cf8ff57350c81729ff24d68ed5` |

Retrosheet permits commercial product use and requires its full notice to appear prominently. The candidate includes that notice in the API calibration metadata and alongside the public metric table. Preserve it in any future distribution. Data fee $0. [Use notice](https://www.retrosheet.org/notice.txt)

## Statistical and software contract

The league constant equals league ERA minus the league uncalibrated FIP component. In recorded outs it is (27 ER − 39 HR − 9 (BB + HBP) + 6 K) / outs. Pitcher FIP equals 3 × (13 HR + 3 (BB + HBP) − 2 K) / outs + the same-season constant. Walks include intentional walks exactly once. ERA minus FIP subtracts unrounded FIP from unrounded 27 ER / outs. Both outputs use the existing two-decimal half-up display policy. Negative values are permitted. [FIP methodology](https://library.fangraphs.com/pitching/fip/)

The existing PP-02/PP-05 population determines role, club, dates, baseline, comparison and rolling windows. HR, BB and K use the existing individual pitching evidence, HBP the qualified opponent line. Recorded outs include eligible zero-out outings. Every outing in the represented window must have every required component. An unknown component withholds the corresponding rate and coverage counts identify the affected sample. Zero total outs yields undefined FIP. Missing ER independently withholds the difference. Only an explicitly regular, single calibrated season qualifies. Postseason and combined filters remain withheld even if only regular-season rows happen to be returned.

**Reference storage and continuity.** Release the four league component rows and archive digests as a version-controlled read-only backend resource. Reviewed reference changes travel with the reader release and are included in the selection identity alongside existing source revisions. A changed digest returns 409 to a stale request. The existing writer needs no new authority, job, schedule or database migration. Ordinary synchronization continues qualifying the pitcher-side components. A future season needs a separately acquired, reconciled and approved final reference before FIP can appear. There is no generic constant or 2027 fallback. Prior immutable publications retain their original meaning.

## Independent controls and cost

Chavez's complete 46-outing 2024 Atlanta sample returned FIP 4.43, ERA minus FIP −1.30 and last-five FIP 1.60. Blackburn's seven 2025 Mets outings returned 4.40, 2.44 and 5.59 respectively. His eight Yankees outings returned 4.37, 0.91 and 3.01. Separate Retrosheet pitcher-line aggregation matched all three selected totals, recent values and all 49 rolling windows. Isolated controls covered missing HBP and ER, combined/postseason scopes, a corrected calibration digest, zero outs and nonzero components in a zero-out outing. [Player controls](selection-checks.json)

The candidate ran against isolated PostgreSQL and the production data through a read-only product-role connection. Five production-scale requests each made three SQL statements. Request latency was 113–821 ms and decoded JSON was 6,410–14,193 bytes. Chavez's 46 appearances took 821 ms, including connection and application overhead, of which 195 ms was timed in database driver calls. These are candidate Flask timings, not public endpoint latency. The reference uses no additional SQL. The relevant isolated backend suite passed 29 tests, frontend passed 1,337, the production build passed, and 36 Chromium, Firefox and WebKit cases passed across desktop and mobile. Browser coverage used captured candidate responses. No hosted or deployed FIP verification is claimed. [Candidate measurements](production-scale-candidate.json) · [Isolated measurements](isolated-candidate.json)

## Remaining metric decision

* **wOBA.** The four plays members contain pre/post base occupants and outs, runs, PA, IBB, walk, HBP and hit type. This makes rights-cleared independent weights feasible in principle. A separate approved method must validate 24-state run expectancy, inning ends, walk-offs and automatic runners, event run values relative to outs, and season-specific OBP scaling. Use unintentional BB in both the weighted numerator and AB + BB − IBB + HBP + SF denominator. Retrosheet supplies no preapproved set of those six weights. An independently named reconstruction would require verification before public use.
* **xFIP.** Plays identify the pitcher and include fly, popup, hit type and home-run indicators. The four seasonal fly flags totaled 40,992, 41,641, 42,093 and 42,372. Only 5,334/5,868, 4,989/5,453, 5,177/5,650 and 5,125/5,575 homers were coded fly. A denominator made from the raw flag cannot simply be paired with a published league HR/FB. Establish compatible treatment of popups, line-drive homers, bunts, missing trajectories and pitcher attribution, using one classification population on both sides. Either validate and approve a separately named Retrosheet methodology or obtain matching licensed pitcher and league components. Withhold xFIP meanwhile.
* **Official xBA, xwOBA and xERA.** These archives provide no official Statcast pitcher-season expected-statistic feed. Existing rights-cleared season-level provider and sample requirements remain in force. No further acquisition or license purchase is proposed as part of this release.

Private backend candidate: `1d289df6329269bed172148cee07c9a6217ddd85`. Both candidate branches are named `codex/phase3-fip`. Before production promotion, run required hosted checks on the release revisions, deploy the reader first, verify the scoped results and stale identities, then deploy the frontend and verify the notice on desktop and mobile. Rollback uses the preceding application/API pair. There is no persistent database state to reverse.
