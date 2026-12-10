# Statistical definitions and coverage

`recorded_pitcher_performance_v1` uses the PP-02 lines relation and the individual pitcher's half-up rate formatter. For the sampled game population, include a zero-out, positive-pitch outing; exclude placeholders, unsettled finality and unsupported resumed dates through the existing selector. Use the recorded club for each game. Doubleheaders count as distinct appearances on one pitching day. A group with an unknown role has a null games-started total and an explicit known-role count.

## Counts and rates

| Measure | Calculation | Necessary evidence |
|---|---|---|
| Appearances, distinct days, starts | Number of qualified pitcher/game keys, distinct official dates, count of starts | PP-02 eligibility and role. |
| Outs, innings | Sum integer outs. Display quotient and remainder of division by three. | Qualified recorded outs. |
| Pitches, BF, hits, runs, ER, HR, BB, HBP, K, WP, saves, holds, blown saves | Sum the qualified value for each selected outing. Return null when any required count is unknown. | PP-02 field-specific rules. An unverified zero run/decision remains unknown. Positive save/hold/blown-save evidence is counted; absence of a verified decision can withhold the total. |
| ERA | 27 × ER / outs | Earned runs agree with matched final official pitcher lines, including explicit zeros. |
| WHIP | 3 × (H + BB) / outs | Qualified hits, walks and outs on every line. |
| K%, BB%, K−BB% | 100 × K / BF, 100 × BB / BF, 100 × (K − BB) / BF | Reconciled individual K/BB/BF domain, including K + BB ≤ BF and agreement with observed stored counts. |
| K/9, BB/9 | 27 × K / outs or 27 × BB / outs | Corresponding nonnegative official component and agreement with recorded value where present. The unrelated BF component may be missing. |
| HR/9 | 27 × HR / outs | Explicit official HR count agrees with the qualified recorded value. |
| Inherited, scored, stranded | IR, IRS, IR − IRS | Separate regular-season relief population, resolved game side, matched receipt and consistent counts with IRS ≤ IR. |
| Inherited scored %, stranded % | 100 × IRS / IR, 100 × (IR − IRS) / IR | Complete qualifying runner receipts, positive IR. Zero inherited produces valid zero counts and undefined percentages. |

All rates pool the components before division. Coverage must include every outing in that rate's represented sample. A partial *season* can still have a complete measured *sample*. The minimum for publishing a value is at least one covered outing, complete required inputs and a positive pooled denominator. The individual contract uses two decimals and decimal round-half-up. Team Board group thresholds and publication identities stay with the Team Board. PP-02 can qualify a traditional counting field under different evidence rules from the corresponding rate. In particular the official component receipt may supply additional reconciled evidence or be absent on an otherwise qualified game log.

The shared ledger currently recognizes the performance-lines receipt for regular-season games. This reader additionally requires a resolved appearance club before using that receipt. Consequently, ERA, HR/9, strikeout and walk component rates can be unavailable for a postseason selection whose innings, hits, walks and WHIP qualify. In a mixed selection, a missing required receipt withholds the pooled rate across that selection. Individual regular/postseason split samples are evaluated independently. An official K or walk in excess of known BF, including the sum when both components are present, invalidates the per-nine component evidence.

Period differences use the displayed two-decimal rates. Percentage differences are percentage points. Baseline and recent windows overlap by design. Rolling windows use the last N selected appearances ending at each game; they include zero-out appearances and start only after N selected games. Each window independently qualifies its component coverage. Earliest/latest dates are represented facts. None of these comparisons establishes significance or future performance.

## Situational split assessment

| Dimension | Delivery and limitations |
|---|---|
| Home/away, historical club, opponent | Group qualified appearances by PP-02 game side, club or opponent. Unresolved keys form an unknown group. Each group's rates and denominators are recomputed from its lines. |
| Regular season/postseason, starter/relief | Group by official game type or confirmed appearance role. Unknown role remains a separate group for all-appearance queries. Whole-postseason receipt assertions remain internal audit findings. |
| Batter handedness | Deferred. Requires batter-side evidence, qualified completed PA attribution, split-specific counts and reconciliation; the pitcher-game line cannot assign individual outcomes. |
| Entry leverage | Deferred. Coverage of qualified entry leverage is limited. A pitcher-season performance-by-leverage contract with an eligible, reconciled sample has not been established. |
| Runners on / bases empty | Deferred. Requires qualified pre-event base state, responsibility across pitching changes and event-specific outcomes. |
| Inherited traffic | Separate receipt-qualified module. Scored/stranded percentages describe inherited runners. Conventional LOB% has a different definition. |

## Advanced and withheld metrics

| Metric | Input, implementation and public delivery decision |
|---|---|
| FIP | Recorded HR, BB, HBP, K and outs components exist for some samples. Season calibration and treatment of walks lack a verified public pitcher contract. |
| xFIP | Needs qualifying fly balls, league HR/FB and a season FIP constant. No qualified replacement-HR calculation or verified references for these periods. |
| xERA | Needs the authoritative provider result and its model/season eligibility. Retained tracking inputs do not establish the provider's value. |
| wOBA | Some terminal values/weights exist. Eligible BB, IBB, SF, hit types and complete PA denominators across selected outings remain unqualified. |
| xwOBA | Some estimated contact values exist. Terminal-event ownership, uncovered contact, season method and non-contact weights lack a qualified public aggregator. |
| BABIP | Requires authoritative opponent AB, HR, K and SF. BF cannot replace AB. No reconciled public individual contract. |
| LOB% | Required component coverage and an approved individual estimator are absent. Inherited-runner receipts answer a different question. |
| Opponent AVG, OBP, SLG, OPS | Require complete qualified AB, H, BB, HBP, SF and total bases as applicable. Missing authoritative denominators and terminal PA reconciliation prevent delivery. |
| Intentional walks | The shared qualified line has no separate verified IBB field; official BB remains the total walk count. |

The prior capability assessment and inventory document provider observations and internal calculations for some of these domains. None of the advanced metrics above has verified historical scope, a complete approved pitcher-profile calculation and verified public delivery together. No constants or source data were acquired for this package.

## Individual regular-season source authority

The approved extension is identified by `component_authority=individual_regular_source_v1` in a Performance response. A response without this identifier uses the earlier evidence contract. Both paths use the existing PP-02 population and pooled formulas above.

A latest accepted MLB regular-season pitching game log can qualify a component for one pitcher in one game. The read requires a unique official split, MLB sport, pitcher, game, official date, recorded historical club, starter/relief flag, and a match on recorded outs, pitch count, hits and walks. Every newly qualified component requires an explicit nonnegative source integer and an equal canonical value. ER also requires matching runs and ER ≤ runs. HR must be ≤ hits. The season path checks K + BB ≤ BF across the complete K/BB/BF group. Both inherited values must be present for a relief appearance, with scored ≤ inherited. Explicit zero is evidence. Missing and contradictory values withhold dependent rates.

The source revision and refusal are read in the same database snapshot as the game lines. A change to the contributing source identity invalidates a prior Performance selection. A later refusal cannot revive an older season observation. A current independent box can veto a contradictory player, side, role or component. Existing valid final-game evidence remains independently applicable. This extension does not certify complete pitching sides, update a game checkpoint, change team calculations or revise a published historical edition. WHIP retains its recorded H, BB and outs contract. Postseason continues to use its existing rules.

## Proposed postseason extension, verified in isolation

A candidate response with `component_authority=individual_round_source_v1` uses a separate official pitcher-season game log for each selected postseason round (F, D, L or W). The round in the request, split and PP-02 appearance must match. Duplicate game keys within the source scope, refused or superseded evidence, wrong historical side, role or date, and conflicting counting components retain their individual-evidence exclusions. A regular-only response keeps its existing authority identifier. There is no change to game-level receipts or the public appearance-completeness labels.

Use the same pooled rate denominators for the selected recorded appearances. For mixed competition, qualify each component in its own competition before pooling. Inherited-runner counts apply only to qualified relief outings, with both IR and IRS explicit and matching; percentages require a positive pooled IR. This extends the eligible relief population only on the new contract. [Postseason qualification review](../../statistical-data-completeness/postseason/POSTSEASON_AUTHORITY_REVIEW.md)
