# Historical pitch-tracking readiness

The 2023–26 selected population has **2,156,227 official pitches**. PP-04 can serve **136,185 reconciled pitches** in **4,158** of 63,511 appearances. Every such outing is from 2026. Qualified batter-sequence access reaches 10,254 appearances in 1,174 games. These counts measure different evidence.

| Season | Round | Selected outings | Eligible pitches | Raw PBP pitch events¹ | Current pitch rows | Reconciled pitches | Outings with pitch detail | Outings with batter sequence |
|---|---|---|---|---|---|---|---|---|
| 2023 | R | 3165 | 84075 | 0 | 0 | 0 | 0 | 0 |
| 2024 | D | 109 | 2494 | 0 | 0 | 0 | 0 | 0 |
| 2024 | F | 22 | 518 | 0 | 0 | 0 | 0 | 0 |
| 2024 | L | 74 | 1890 | 0 | 0 | 0 | 0 | 0 |
| 2024 | R | 18478 | 641534 | 0 | 0 | 0 | 0 | 0 |
| 2024 | W | 55 | 1274 | 0 | 0 | 0 | 0 | 0 |
| 2025 | D | 53 | 1113 | 0 | 0 | 0 | 0 | 0 |
| 2025 | F | 49 | 1189 | 0 | 0 | 0 | 0 | 0 |
| 2025 | L | 25 | 603 | 0 | 0 | 0 | 0 | 0 |
| 2025 | R | 20257 | 695035 | 0 | 0 | 0 | 0 | 0 |
| 2025 | W | 27 | 817 | 0 | 0 | 0 | 0 | 0 |
| 2026 | D | 162 | 4629 | 4629 | 4629 | 4547 | 160 | 162 |
| 2026 | F | 84 | 2592 | 2592 | 2592 | 2592 | 84 | 84 |
| 2026 | L | 104 | 2772 | 2772 | 2772 | 2772 | 104 | 104 |
| 2026 | R | 20791 | 714172 | 108730 | 125080 | 124850 | 3756 | 9848 |
| 2026 | W | 56 | 1520 | 1520 | 1520 | 1424 | 54 | 56 |
| all | all | 63511 | 2156227 | 120243 | 136593 | 136185 | 4158 | 10254 |

¹ Raw PBP counts are `isPitch` events in the latest retained legacy game artifacts plus additional digest-checked local archive games, deduplicated by game. The raw census uses the source PA matchup pitcher and may differ from official stint attribution, especially during a PA. An automatic call can have different event semantics across providers. Missing a raw artifact in those two audited sets does not erase a normalized event with a valid processing receipt. Public PP-04 requires a complete marker, target date/type and both game sides, zero unresolved pitcher/mismatch counts, matching current pitch fingerprints, matched pitcher and fielding team, and 1–300 actual selected events equal to the appearance pitch count. Play sequences have a separate 150-row bound. The coverage figures do not infer unobserved rest or pitching work.

## Measurement-specific evidence

The exact current-row census found 136,593 pitch rows. All 136,593 matched qualified outing identities and sides, and 136,185 belonged to fully reconciled appearance sets. Of the last group, 136,156 have starting-speed values, 136,102 have spin rate, 136,156 have horizontal plate location and 23,589 have launch speed. A BBE denominator is appropriate for contact metrics. The 23,589 figure measures known values on pitch rows and does not establish a hard-hit percentage. Official call descriptions cover the full reconciled set, including 21,994 called strikes, 14,253 swinging strikes and 768 blocked swinging strikes. The 358 current pitches with a correction flag identify corrected pitch records, without proving that pitch classification was the field corrected.

The source-stage table counts explicit raw keys, including measured zeros and false flags. The persistence-stage table counts known current values and presence **within** a reconciled pitch set. The latter is not an approval for normalized movement delivery. The separate Savant table counts nonblank cells for each provider column on both retained dates. [Field presence by season and round](evidence/pitch-fields.csv) · [Pitch call observations](evidence/observed-calls.csv) · [Savant fields](evidence/savant.csv)

Qualified regular relief entry inning and margin are available on 7,580 of 48,128 eligible outings under the PP-04 marker and stint requirements. Current final-appearance versions contain entry outs for 1,396 and an entry base-state field for 2,007 selected regular relief appearances. A present base-state object does not prove responsible-runner outcomes. Recorded game-log leverage was absent on the inspected competitive population. Batter handedness is present as PA-level raw matchup evidence; a switch hitter's actual side, final credited batter and pitching-change attribution are prerequisites for a handedness split. [Entry-state counts](evidence/entry-coverage.csv)

## Physical meaning and deferred obligations

MLB `coordinates.x0/y0/z0` and initial velocity and acceleration describe provider trajectory in its native frame. The legacy columns named `release_position_*` store trajectory origin. Savant physical release position, extension and spin axis have their own provider fields. MLB spin direction cannot establish Savant spin axis. Preserve raw pfxX/Z, breakHorizontal, breakVertical and breakVerticalInduced with original provider field, unit, edition, hemisphere/sign and catcher coordinate convention. Never derive arm-side signed break by simply renaming horizontal break or invert gravity by treating vertical acceleration as IVB.

An isolated future verification can pair the already retained 2026-10-28 MLB/Savant observations on game, PA, pitch and actual pitcher. Exclude automatic calls, preserve missing values, compare like tracking planes and units, handedness signs on both arms and trajectories under the same documented physical model. The retained 2017-08-28 comparison is an older-instrument control outside the selected appearance years. The 2026 plate coordinate and zone definitions changed with ABS. Keep raw evidence distinct until independent reference values validate gravity-relative and arm-side conversions and the public methodology has been approved. [Official Statcast CSV definitions](https://baseballsavant.mlb.com/csv-docs)

## Coverage and next dependency

The candidate fetch catalog had no Savant CSV requests. Separate retained archive scopes hold 255 records for October 28, 2026 and 2,824 for August 28, 2017. The 2017 evidence includes 16 automatic calls; 718 records have estimated wOBA. The 2026 capture has 70 nonblank estimated wOBA values and 70 nonblank wOBA denominators. A nonblank denominator may equal zero. The V3 discipline reader already implements bounded chase, zone, whiff, strike and put-away calculations under its capture/population rules. No new public pitch-discipline or situational rates were qualified here.

For a later authorized phase, reconcile the retained game/period and processing-marker overlap first. Only then inventory missing official `/game/{gamePk}/playByPlay` by game or Savant detail CSV by eligible date. A missing speed, spin or contact value on an otherwise complete official game may be an intrinsic tracking gap. It does not justify refetching an entire season. Phase 2 work remains assessment-only.

## Subsequent pitcher-profile implementation

The Phase 2 production closeout supersedes this initial census. The PP-06 review candidate now consumes qualified official sequences, measurements and independently matched daily calls through the bounded Arsenal reader. The isolated PP-06 completion candidate adds receipt-bound projected stance, pre-count, Savant zone and physical release. Production use requires approval of the projection and its population. The PP-06 capability register records the disposition of each affected Arsenal group. [Final historical census](phase-2/final-production/PHASE_2_PRODUCTION_CLOSEOUT.md) · [Arsenal capabilities and deferred work](../pitcher-profile/pp-06/PP_06_CAPABILITY_DISPOSITION.md)
