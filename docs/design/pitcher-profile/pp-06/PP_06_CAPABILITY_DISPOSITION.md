# PP-06 capability and deferred-work register

This is the implementation addendum to the dated AR rows of the original pitcher profile capability matrix. The Phase 2 closeout supplies the historical population. PP-06 makes bounded analytical reads over that evidence. [Phase 2 field census](../../statistical-data-completeness/phase-2/final-production/final-official.json)

| Matrix area | Candidate disposition |
|---|---|
| AR-001–011, 015–022, 024 | Reuse official identity, qualified sequences, codes and colors. Aggregate type count, usage, primary type, monthly mix, measured velocity distribution, comparable recent observations, spin and extension. Individual game detail remains in Game Log. |
| AR-012–014 | Filter by after-count and group usage by inning. Batter stance, true pre-count and leverage splits remain withheld. Current player handedness cannot resolve historical switch-hitter stance. |
| AR-023, 025–039 | Savant spin axis and physical release coordinates require qualified pitch-specific access. Trajectory origins remain distinct. Normalized horizontal movement, arm-side movement, gravity-inclusive vertical break and induced vertical break remain restricted by Decision X. |
| AR-040–047 | Paired official plate coordinates support the counted grid and deterministic enlarged scatter. No synthetic strike-zone outline. A pooled batter-specific zone, Savant zone split and before-count filter remain unavailable. |
| AR-048–061 | Exact matched call taxonomy supports strike, swing, whiff, called strike, CSW and contact on its qualified subset. Chase and in/out-zone contact require individual Savant zone values. |
| AR-062–069 | Official in-play trajectories and eligible exit velocity/launch angle summaries ship. The retained hard-hit contract needs pitch-specific batted-ball tracking. Opponent wOBA and expected outcomes remain outside PP-06. |
| AR-070–080 | Official, qualified, matched, measured, unknown and field-exception counts stay separate. Selection identities are correction-sensitive. Career completeness, expected statistics and active spin remain unavailable. |

## Remaining read dependency

A bounded read-only catalog and grant inspection found the normalized public pitch relation and the accepted daily receipts. The production API role can read those relations. It has neither candidate schema usage nor SELECT on candidate payloads. The Phase 2 Savant value reader replays the original date-wide CSV. The public pitch relation lacks the batter stance, Savant zone key, physical release position and spin-axis columns needed for participant-specific aggregation. Day-wide known counts cannot be allocated to one pitcher.

A separately reviewed pitch-keyed read projection could expose just the admitted measurement, stance and zone fields with receipt identity and field exceptions. It would need correction invalidation and qualification against current official pitch identity. Whole-slate source bytes, permanent raw-source grants and writer changes are unnecessary for this candidate. No such schema or permission change is included.
