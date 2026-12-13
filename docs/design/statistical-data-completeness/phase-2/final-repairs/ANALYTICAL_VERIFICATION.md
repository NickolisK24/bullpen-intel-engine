# Analytical verification

## Denominator proposals

Use the full selected PP-02 pitcher/game population, narrowed to independently matched thrown pitches on qualified dates. Retain the selected appearance count, the count with applicable source evidence, the eligible and known-input denominators, and the unresolved count. Pool integer counts before division. Withhold a full-population percentage whenever an unresolved input could change its numerator or denominator. A deliberately labeled measured subset may show its own numerator and denominator. A zero denominator yields an undefined rate. A known zero numerator and positive complete denominator yields 0%. Replay corrections against the pinned successors and preserve prior source values.

| Measure | Numerator | Denominator | Missing input |
|---|---|---|---|
| CSW% | Called strikes plus misses in the existing discipline taxonomy | All matched thrown pitches in scope | An unknown call withholds the rate. A foul is a measured non-CSW outcome. |
| Contact% | Swings in the existing CONTACT taxonomy | All swings, including missed bunts and blocked swinging strikes | An unknown swing decision affects both eligibility and completeness. |
| In-zone / out-of-zone contact% | Contact on swings in the specified zone group | Swings in the same group | Savant codes 1–9 are inside and 11–14 outside. An unknown zone on a swing affects each group it could enter. An unknown zone on a known take affects neither group. |
| Hard-hit% | Qualified in-play batted-ball events with valid exit velocity ≥95 mph | All qualified in-play batted-ball events for a complete rate | Use reconciled thrown pitches with Savant type X and an agreeing official in-play outcome. On the retained example all 43 type X rows were hit_into_play and the official sequence recorded 43 in-play pitches. Track eligible and measured separately. A missing exit velocity withholds the full rate. An out-of-play foul never enters. A measured exit velocity below 95 counts as a known negative. |

An automatic ball or strike affects none of these thrown-pitch denominators. Velocity or pitch classification exceptions need only exclude a discipline claim when the disputed field is part of its selection, such as a pitch-type split. Pitcher, batter, pitch order, call and applicable identity evidence still have to reconcile.

Game 775326 yielded 106/313 CSW, 103/164 contact, 75/100 in-zone contact, 28/64 out-of-zone contact and 15/43 hard-hit. Four automatic calls were excluded. The contact groups reconcile to the pooled contact numerator and denominator. Independent controls exercised a missing exit velocity, a missing swing zone, the inclusive 95 mph boundary, an automatic call and an empty population. These are proposed analytical contracts. [Retained replay](denominator-replay.json) · [MLB hard-hit definition](https://www.mlb.com/glossary/statcast/hard-hit-rate)

## Decision X

Three independently bound official observations contained 861 thrown pitches with complete position, velocity and acceleration vectors. For each pitch, solve the forward-time root of y(t) = y₀ + vᵧt + ½aᵧt² at each candidate plate plane. Evaluate x(t) and z(t) with the same time, then compare those results with the official feed's pX and pZ. In all three games, the median absolute vertical residual at 17/12 ft was under 0.00018 ft. At 8.5/12 ft it ranged from 0.077 to 0.082 ft. Even the 2026 official-feed sample reproduced the front-plane coordinate. Savant documents a 2026 change for its own plate coordinates. Transferring one provider's convention to the other would materially change the displacement. [Paired-plane results](trajectory-replay.json) · [Savant field definitions](https://baseballsavant.mlb.com/csv-docs)

This check reproduces a fitted trajectory at a known plane. Public clearance for arm-side movement, induced break, and break with gravity additionally requires a verified physical baseline for each measurement. The retained same-event values exhibit the handedness and scale relationships in the accepted assessment. The native arm-side values still conflict with the documented inch scale, and the reference trajectory for movement remains unverified. Keep both provider originals and the public restriction. [Signed handedness and scale controls](../final-readiness/cross-provider-physics.json)

## Luis Ortiz

All seven retained game sources identify MLB pitcher 656814 on club 143. Their throw counts are 15, 17, 30, 25, 18, 19 and 10. Each reconciles with the official pitching side and play-by-play ownership. Production application pitcher 1436 holds official ID 682847 and the same display name. In isolated PostgreSQL the existing official-line resolver created a separate inactive identity for 656814 without a current club. A repeat resolved the same local row and a byte comparison preserved the namesake's row in every transaction. The proposed production correction is a single distinct admission followed by separately verified game reconciliation. It requires founder approval. [Game-specific evidence and source digests](ortiz-isolated.json)

The complete isolated projector also passed twice for all seven games after the separate identity admission. It reconciled 2,098 whole-game pitches. The existing PP-02 population selects 23 appearances and 547 throws in those games. The identity correction alone would not add Ortiz to PP-02. Each trial rolled back and preserved the original namesake. [Isolated full-game projection](ortiz-projector-replay.json)
