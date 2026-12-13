# Advanced individual pitcher statistics

## Appearance population and counts

PP-02 selects one official pitcher/game appearance per qualified historical date, competition, club and role. PP-05 pools components for the selected period, its recent subset, each split, and each rolling window independently. The same formulas apply to regular-season, individual postseason and combined competitive appearances within a season. A complete recorded sample can belong to a partially documented season.

The version-two witness uses the latest accepted, digest-verified MLB pitching game log and any applicable latest box witness. It requires one identified line, matching game type, player, game, baseball date, team, role, recorded outs, hits, walks and pitches. An available contradictory box field withholds that field. A refused box or uncredited player withholds the line. Zero is a valid count. Pitcher/game eligibility and team statistical authority remain with their original readers.

AB is the explicit opponent at-bat count. BF includes additional events. Where every accounting component is explicit, compare BF with AB + BB + HBP + SF + SH + catcher interference. Withhold AB-based rates on an unexplained mismatch. IBB is part of total BB. SH and interference are outside the OBP denominator. Check TB against H + 2B + 2×3B + 3×HR when inputs exist. Runs include unearned runs.

| Measure | Pooled numerator | Pooled denominator |
|---|---|---|
| Opponent AVG | H | AB |
| Opponent OBP | H + BB + HBP | AB + BB + HBP + SF |
| Opponent SLG | TB | AB |
| Opponent OPS | Unrounded OBP + unrounded SLG | Each component retains its denominator |
| BABIP allowed | H − HR | AB − K − HR + SF |
| HR per BF | 100 × qualified HR | Qualified BF from Phase 1 |
| Estimated strand percentage | 100 × (H + BB + HBP − R) | H + BB + HBP − 1.4 × HR |
| Singles / extra-base hits | H − 2B − 3B − HR / 2B + 3B + HR respectively | Counts |
| Doubles, triples, total bases | Explicit qualified counts | Counts |

Estimated strand rate is a model for run prevention. Its response carries both components multiplied by five for exact integer arithmetic. Small samples can produce estimates outside 0–100%. The existing inherited-runner module measures observed runner outcomes separately. Each metric requires all selected outings to supply its own inputs. The reader returns covered outings even when a missing input or nonpositive denominator prevents a rate. Slash-line statistics use three decimal places and percentages use one, rounded half-up after pooling. [MLB OBP](https://www.mlb.com/glossary/standard-stats/on-base-percentage) · [MLB SLG](https://www.mlb.com/glossary/standard-stats/slugging-percentage) · [MLB BABIP](https://www.mlb.com/glossary/advanced-stats/babip) · [FanGraphs estimated LOB%](https://library.fangraphs.com/pitching/lob/)

## Contact profile

The official PP-04 sequence gates pitch events. Use the current official in-play flag, finite exit speed ≥0 and finite launch angle. Mean EV (mph) and mean LA (degrees) each carry their own measured count. A ground ball, fly ball, line drive or popup contributes to exactly one official trajectory class. Percentages divide by the sum of those four recognized classes. Other labels and absent trajectories appear in the unclassified count. GB/FB divides recorded ground balls by recorded fly balls. Popups are separate. Fielding location and infield-fly decisions require separate evidence.

Hard-hit percentage reuses PP-06 verbatim. Among independent, complete-date matched, classified in-play events, numerator is measured EV ≥95 mph and denominator is eligible in-play events. A missing required EV or an unresolved call withholds the rate. Known counts and unresolved count accompany the null. The chart can therefore show an official mean EV and a different hard-hit denominator. Automatic calls are excluded. No method consumes disputed batter outcomes. [MLB hard-hit rate](https://www.mlb.com/glossary/statcast/hard-hit-rate)

## Withheld methods

| Measure | Proposed method | Required authority or missing dependency |
|---|---|---|
| FIP | (13 HR + 3 (BB + HBP) − 2 K) / (outs / 3) + season cFIP | All walks for the displayed Library definition. Establish identical walk treatment in the selected calibration. A constant aligns league scales, and FIP models component performance. Require final MLB regular-season reference revision. |
| ERA − FIP | Qualified ERA less qualified FIP on the same outs and scope | Both components and matching season/competition |
| xFIP | Replace HR in FIP with compatible pitcher FB × league HR/FB | Same source convention for HR, batted flies and infield flies in both populations. Official MLB air outs exclude hits and cannot supply this denominator. |
| wOBA allowed | [wBB (BB−IBB) + wHBP HBP + w1B 1B + w2B 2B + w3B 3B + wHR HR] / [AB + BB−IBB + HBP + SF] | Six versioned season weights, approved scope and compatible event scoring. Alternative provider path requires unique terminal PA values and a matched eligible woba_denom, pooled across eligible PAs. |
| xBA / xSLG / xwOBA | Provider expected hits / AB, expected bases / AB, or expected weighted contributions / provider eligible PA denominator | Expected contact contributions alone omit other outcomes. Establish treatment of K, BB, IBB, HBP, unmatched batted balls and provider model/version. Only official supported player/season populations can inherit a published leaderboard value. |
| xERA | Official Statcast pitcher xERA | Official model and eligible player-season scope. No local conversion. |
| Barrels | Provider launch_speed_angle = 6 among eligible classified batted balls | Pin the official class and BBE denominator to each verified pitch revision, with explicit missing coverage. |
| Handedness, terminating pitch type, count, inning, score | Credited terminal PA outcomes in the requested situation | Need an accepted attribution and eligibility contract for mid-PA substitutions, held outcomes and missing or conflicting classifications. Seeing a count or pitch type during a PA is insufficient. |

Use null for missing required inputs or nonpositive denominators. A source/reference correction must recompute dependent populations and their identities. No postseason, mixed-competition, in-progress or arbitrary rolling-window calibration is authorized by a regular-season reference alone. [FanGraphs FIP](https://library.fangraphs.com/pitching/fip/) · [xFIP](https://library.fangraphs.com/pitching/xfip/) · [wOBA](https://library.fangraphs.com/offense/woba/) · [Savant CSV fields](https://baseballsavant.mlb.com/csv-docs) · [MLB xERA](https://www.mlb.com/glossary/statcast/expected-era)
