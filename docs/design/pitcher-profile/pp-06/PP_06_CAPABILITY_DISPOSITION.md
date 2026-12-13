# PP-06 capability and deferred-work register

This is the implementation addendum to the dated AR rows of the original pitcher profile capability matrix. The Phase 2 closeout supplies the historical population. PP-06 makes bounded analytical reads over that evidence. [Phase 2 field census](../../statistical-data-completeness/phase-2/final-production/final-official.json)

| Matrix area | Candidate disposition |
|---|---|
| AR-001–011, 015–022, 024 | Reuse official identity, qualified sequences, codes and colors. Aggregate type count, usage, primary type, monthly mix, measured velocity distribution, comparable recent observations, spin and extension. Individual game detail remains in Game Log. |
| AR-012–014 | Filter by after-count and group usage by inning. Matched Savant rows supply batter stance and pre-count. Recorded leverage remains unavailable. Current player handedness cannot resolve historical switch-hitter stance. |
| AR-023, 025–039 | Savant spin axis and physical release coordinates use qualified pitch-specific access through the proposed projection. Trajectory origins remain distinct. Normalized horizontal movement, arm-side movement, gravity-inclusive vertical break and induced vertical break remain restricted by Decision X. |
| AR-040–047 | Paired official plate coordinates support the counted grid and deterministic enlarged scatter. No synthetic strike-zone outline. Batter limits describe a single sampled throw. Provider zones support contact and chase splits. |
| AR-048–061 | Exact matched call taxonomy supports strike, swing, whiff, called strike, CSW and contact on its qualified subset. Chase and in/out-zone contact use individual Savant zone values. |
| AR-062–069 | Official in-play trajectories and eligible exit velocity/launch angle summaries ship. Hard-hit uses projected Savant in-play EV and agreeing official in-play evidence. Opponent wOBA and expected outcomes remain outside PP-06. |
| AR-070–080 | Official, qualified, matched, measured, unknown and field-exception counts stay separate. Selection identities are correction-sensitive. Career completeness, expected statistics and active spin remain unavailable. |

## Evidence disposition

| Evidence state | Product behavior |
|---|---|
| Qualified and inaccessible under the baseline product role | Native Savant stance, balls/strikes before, zone, batter limits, X/Z release, axis and in-play EV are retained at the pitch key. The isolated projection exposes only typed analytical fields pinned to the current official event and qualified daily receipt. |
| Retained without an accepted current daily match | Official pitch identity can continue to qualify. Savant-dependent values remain unavailable until the applicable receipt and projection qualify. |
| Accessible official fields with different semantics | MLB count after and plate coordinates retain their own labels. MLB trajectory origins and spin direction do not supply Savant release position or spin axis. |
| Source field absent or disputed | Missing stance or count cannot match the corresponding filter. Missing bounds or axis leave the field unavailable. Classification disagreement excludes unsupported type-specific cross-provider claims. A speed disagreement alone does not invalidate a matched call. |
| Physically unverified or outside the approved scope | Decision X still restricts normalized horizontal movement, arm-side movement, gravity-inclusive vertical break and induced vertical break. Recorded leverage has no approved input here. Predictive grades and expected outcomes remain outside Arsenal. |

Historical and future dates require a current projection before the new fields are available. The database proposal, retained-data execution and production approval boundary are recorded in the [release plan](PRODUCTION_RELEASE_PLAN.md).
