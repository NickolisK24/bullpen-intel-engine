# Phase 3 founder review

The opponent-statistics and batted-ball release is in production. The subsequent isolated review covers barrel classification, credited terminating-pitch splits, writer compatibility and the seasonal reference decision. [Production release](release/PRODUCTION_RELEASE.md) · [Barrel and situational review](contact-attribution/FOUNDER_REVIEW.md)

## Original opponent-statistics review

**Decision requested:** approve the isolated opponent-statistics and contact-profile candidate, including the two-function witness upgrade and the staged retained-source refresh. The release requires zero provider acquisitions. Defer new reference feeds and official expected statistics to a separate decision.

| Review item | Result |
|---|---|
| Private backend | `codex/phase3-advanced` at `971dce2716d1eb4ee4ef6860202141ffcac0f5cb` |
| Application implementation | `codex/phase3-advanced` at `565b0d34c80fe0fd939ebb2255e3678de6fe580e` |
| Production status | Read-only comparisons complete. Candidate functions, API and frontend remain isolated. |
| PostgreSQL change | Extend nine scalar fields on existing individual witness and append version-two observations. Reuse current triggers, roles and indexed subject reads. |
| Additional acquisition | 0 requests for this candidate. One optional seasonal reference publication could support future FIP and wOBA, subject to rights and method verification. |

## What Performance gains

Opponent AVG, OBP, SLG, OPS, BABIP, HR/BF, estimated strand rate, singles, doubles, triples, extra-base hits and total bases use the shared PP-02 population. The same rates are available for supported splits, recent windows and rolling windows. The contact profile adds measured exit velocity, launch angle, classified ground balls, fly balls, line drives, popups, GB/FB and PP-06 hard-hit percentage. It loads only on expansion. Screenshots show isolated historical replay data. [Desktop](evidence/desktop.png) · [Mobile](evidence/mobile.png)

## Statistical evidence

| Population | Qualified result |
|---|---:|
| Official appearances and stored statistical signatures | 63,511 |
| Regular / postseason appearances | 62,691 / 820 |
| Official logs with explicit AB, SF, SH, HBP, IBB, CI, 2B, 3B and TB | 63,511 |
| Candidate with all slash-line and BABIP components | 63,495 |
| Candidate with complete hit-type components | 63,499 |
| Regular recorded pitcher-seasons with defined AVG, OBP, SLG and OPS | 2,332 / 2,348 |
| Postseason recorded pitcher-seasons with defined slash line | 225 / 225 |
| Regular / postseason recorded pitcher-seasons with defined BABIP | 2,331 / 2,348 and 222 / 225 |
| Regular / postseason recorded pitcher-seasons with defined estimated strand rate | 2,324 / 2,348 and 214 / 225 |

The candidate matches the deployed fundamental qualification logic on every selected record. The current source comparison yields 63,499 earned-run and HR/BF input pairs, 63,511 WHIP input sets and 48,799 inherited-runner pairs. The dated Phase 1 closeout had 63,509, 63,511 and 48,807 respectively. Two latest withheld box witnesses affect ten appearances. The two previously documented line conflicts remain. Four additional appearances have mutually agreeing source AB counts but a one-batter difference in BF accounting. The candidate withholds AB-based claims there. Exact game and player identities are included in the census. [Coverage and dispositions](evidence/census.json)

The fresh pitch readback reconciled 2,136,550 pitches over 62,934 complete sequences, against 2,156,227 official pitches. Of 372,800 official in-play pitches in qualified sequences, 371,352 carried exit velocity, 371,575 launch angle, and 372,781 a trajectory label. Native labels outside the recognized four classes are disclosed as unclassified. The PP-06 projection matched 1,260,857 selected pitches; its 220,363 in-play pitches contained 219,550 measured exit velocities. An incomplete measured population can legitimately return an undefined hard-hit percentage. All 40 held batter outcomes remain excluded from public batter-outcome claims. [Tracking coverage](evidence/tracking.json)

Across the 372 entire receipted slates, 227,050 in-play observations carried native expected BA, 227,050 expected SLG, 229,451 expected wOBA and 230,449 a launch-speed/angle class. These counts include pitchers outside the profile selection. The product projection has no approved terminal-PA expected-value or barrel-class contract. In pilot game 775326, the retained CSV contained 78 event rows, 78 wOBA values and 77 explicit denominators. Presence alone cannot establish which rows contribute to a player-season rate. [Whole-slate counts by season and competition](evidence/expected.json)

## Release recommendation

1. Approve the bounded witness upgrade and the staged release in the implementation note. Confirm physical free disk and working space at execution. Preserve the 6 GB operating floor. Isolated relation growth was 12.35 MB for 4,693 scopes.
2. Publish opponent and observed contact measures after API-first acceptance. Chavez's 2024 Atlanta control independently reconciled to .249 AVG, .304 OBP, .427 SLG, .732 OPS, .281 BABIP and 80.3% estimated strand rate.
3. Keep FIP, ERA−FIP, xFIP, wOBA, expected statistics, barrels, infield flies, leverage, and terminal-PA handedness/count/type/score splits deferred. Their source or methodology dependencies differ. Preserve the existing Arsenal movement restrictions and the existing PA holds.

The production-backed candidate measured 781 ms for Chavez's Performance read and 889 ms for the separate contact request. The isolated version-two result measured 184 ms for Performance. These are individual observations; production still serves the accepted PP-05/PP-06 readers. [Verification and plans](VERIFICATION.md)

[Readiness matrix](ADVANCED_METRIC_READINESS.csv) · [Statistical contracts](ADVANCED_STATISTICAL_CONTRACTS.md) · [Reference inventory](ADVANCED_REFERENCE_DATA_INVENTORY.csv) · [Implementation and release sequence](ADVANCED_PERFORMANCE_IMPLEMENTATION.md) · [Acquisition and resource plan](ADVANCED_PERFORMANCE_ACQUISITION_PLAN.md)
