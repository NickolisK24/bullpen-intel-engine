# Calculations and coverage

The first denominator is always the existing PP-02 pitcher/game population. A current pitch sequence additionally needs the PP-04 game marker, game side, date, competition, historical fielding club, both pitcher IDs, current ordered fingerprints, reconciled play processing and an exact positive official pitcher pitch count within the existing 300-pitch bound. The aggregate reads every qualifying sequence in the bounded selection. A missing sequence remains visible in the parent coverage.

| Claim | Eligible population and calculation |
|---|---|
| Composition | Official type count divided by **all** qualified throws in the count/period selection. Unknown types remain counted and withhold the mix percentage. Selecting one pitch type retains the all-type usage denominator. |
| Recent difference | Recent percentage minus the baseline percentage, in percentage points. Both sides independently establish their denominator and classification coverage. Recent qualifying appearances with missing pitch evidence remain in the appearance window. |
| Velocity | Positive finite official starting speeds, in mph. Measured mean, minimum, maximum and two-mph bins each use those observations. A partial speed sample is labeled and counted. |
| Spin and extension | Positive finite rpm and feet respectively. The mean requires every pitch in the displayed group to have that measurement. Each has its own sample count. MLB spin direction and trajectory origin do not establish physical spin axis or release position. |
| Location | Finite paired official plate x/z in feet, catcher's view. Exact zero is a coordinate. Default cells span x from −3 to below +3 ft and height from −1 to below 6 ft. The view discloses observations outside the plot. Expanded points use adaptive axes, no imputed coordinates and no fixed batter zone. |
| Exit velocity, launch angle and trajectories | Official in-play throws. Nonnegative finite mph and finite degrees have independent measured means and denominators. A missing exit velocity does not invalidate a measured launch angle. These measurements consume no terminal batter result. |
| Inning and count | Observed throws grouped by official inning; an unknown inning remains a separate group. The after-count filter uses the official recorded count. The before-count and batter stance filters use the matched Savant row. An automatic call can change the count without producing a throw. |

## Matched outcomes

The latest applicable complete-date review must confirm the accepted matcher, source, game fingerprint and official pitch observation. Other game markers pinned by the date must still agree. A superseding withheld review withdraws the affected matched-rate population. Official tracking and public Game Log facts retain their independent source. Type-filtered matched rates exclude pitch-classification exceptions. A speed-only exception has no effect on a call-only claim.

| Measure | Numerator | Denominator |
|---|---|---|
| Strike | Matched Savant S or X | Matched throws |
| Swing | Verified contact or miss | Matched throws |
| Whiff | Verified misses, including missed bunts and blocked swinging strikes | Matched swings |
| Called strike | Verified called strikes | Matched throws |
| CSW | Verified called strikes plus misses | Matched throws |
| Contact | Verified CONTACT calls, including qualifying fouls and balls put in play | Matched swings |

All six use the existing matcher and discipline taxonomies. Pool component counts before division. Unknown calls withhold the affected rate. A zero denominator yields null; zero successes over a positive known denominator yields 0%. These rates describe the matched subset even when all official sequences qualify. Previously held PA scoring outcomes never enter the calculations.

Chase and contact splits require the Savant zone on each eligible pitch, including an explicit decision for unknown swing zones. Hard-hit percentage requires the agreed in-play population and applicable exit velocity, with ≥95 mph inclusive. A missing eligible EV withholds the complete rate. The retained daily whole-slate totals cannot provide these per-pitcher values. The receipt-bound projection supplies these fields. An unknown zone on a swing withholds both zone contact rates. An unknown zone on a take does not affect contact. Unknown zones withhold the complete chase percentage. Missing EV on an eligible in-play event stays in the hard-hit denominator and withholds its percentage. [Accepted denominators and Decision X](../../statistical-data-completeness/phase-2/final-repairs/ANALYTICAL_VERIFICATION.md)

Release side and height are native Savant X/Z, measured in feet from the catcher’s perspective. Report the measured mean and its own count. Spin axis uses the provider’s 2D X-Z convention in degrees. The histogram wraps 360° to 0°; individual observations retain the native angle. The two batter limits require a valid pair with upper greater than lower. They describe the sampled throw; through 2025 the limits are operator-set, from 2026 ABS-defined. The UI keeps these bounds separate from the official MLB plate-coordinate plot because their physical reference planes can differ. [Savant CSV definitions](https://baseballsavant.mlb.com/csv-docs)
