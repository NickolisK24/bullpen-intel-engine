# Fundamental source acquisition decision

**Recommended immediate inventory: zero requests.** The verified retained repair has no provider dependency. All historical qualified identities already have matched pitcher-season source lines. If further independent boxscore evidence is approved after the retained repair, the exact regular-season inventory contains **6,827 distinct games** and **46,272 selected appearances**. Each CSV row has one MLB Stats API GET, date, competition, affected appearances, missing evidence and an estimated decoded response size. [Deduplicated request inventory](FUNDAMENTAL_STATISTICS_REQUESTS.csv)

## Why the possible inventory is larger than the recommended acquisition

The qualified population spans 8,823 games. There are retained boxes for 1,938. Of the 6,885 other games, 58 are postseason. Fetching those 58 would not satisfy the public regular-game evidence contract; none is in this request inventory. Games with existing mismatched box or checkpoint revisions are also excluded from new requests. A new copy of the same facts is not a reconciliation.

| Regular-game acquisition stratum | Games | Selected appearances | Decision |
|---|---:|---:|---|
| Both historical starting clubs represented | 5,039 | 40,684 | Eligible for a later bounded pilot after rechecking witness absence and expected full-game processing support. Two starters do not prove every reliever is present. |
| One starting club represented | 713 | 3,452 | Hold. The existing full-game processing mechanism cannot certify a missing side from the selected rows. |
| Neither starting club represented | 1,075 | 2,136 | Hold for the same reason. Avoid acquisition solely to raise a percentage. |

Thirty-one games in the inventory already have a completed regular-game work item. Use these as the first candidate pilot, subject to the receipt matching the unchanged work-item revision and source scope. These are an overlapping subset, not 31 additional requests. Chavez's 44 missing independent witnesses are also contained in the CSV. A box may validate several pitchers at once. A missing source game and a missing per-pitcher original statistic are different gaps.

## Mechanism and estimated cost

Use the existing V3 official game boxscore request and payload retention, accepted same-date final/schedule confirmation, immutable digest, canonical final correction path and guarded appearance reconciliation. Recheck the latest scope before each GET, reuse an admitted retained response, respect refusals and preserve corrections. A historical date requires an eligible schedule witness at acquisition; if that dependency is missing, stop that scope and report it rather than automatically acquiring schedules, feeds, season logs or PBP. No such requests are included here.

The mean decoded box was **174,848 bytes** across 1,938 retained selected games; median 173,598. At that mean, 31 requests are about 5.42 MB, and the complete optional 6,827 about **1.194 GB** (1.112 GiB). These are provider decoded-body estimates, not measured bandwidth or Supabase egress. As a planning scenario at 1–3 seconds per serialized request and retention, allow 31–93 seconds for the pilot or 1.9–5.7 hours for all requests, before retries, validation and reconciliation. Hardware, backoff and actual provider compression can change those figures.

Retained-evidence planning needs **$0 incremental purchases**. No live acquisition happened. Provider fee, hosted billing headroom and billable egress for a later execution have no measured dollar amount here. A single full remote reread could transfer about one decoded payload volume; reusing the acquired body and sending scalar receipts instead reduces that exposure. Database journal, WAL and index growth cannot be inferred from response bytes. No increase in billed spend is authorized. A positive coverage increase on the acquisition inventory is conditional on full independent identity, finality and line reconciliation.
