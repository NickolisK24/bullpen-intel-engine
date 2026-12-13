# PP-06 Arsenal production closeout

Arsenal is live on the persistent pitcher profile. The release published the private API first, verified its statistics against retained evidence, then promoted the frontend. [Live Jesse Chavez selection](https://baseballos.app/pitcher/1434?tab=arsenal&arsSeason=2024&arsCompetition=regular)

| Component | Active revision | Production deployment |
| --- | --- | --- |
| Render API | `c61e5783d642735d806478c0948768c6fe5ad0a4` | `dep-dcf2sq40916s739n4nag` |
| Vercel application | `4952418ec473caf27db8815a7055afda2a67f698` | `dpl_p9HnAbQa5sr5gNaDmt9Fe3G8tHbx` |
| Scheduled writer | `aa825646130c97968c37dd92319d2961ac57ae84` | Existing exclusive production writer |
| Signed recovery operator | `ac473ad2b1305aef923fcba4efebaa8327bd87f4` | Existing compatible recovery package |

## Query performance and evidence integrity

For Chavez's 46 appearances and 1,044 pitches, PostgreSQL joined each of 46 game markers to 32 candidate daily receipts before checking eligibility. The correlated receipt check executed 1,472 times. The reviewed projection-key lookup already used the primary key. It returned at most one row per pitch. Adding another pitch index would not address the repeated receipt work.

The released SQL first selects the latest receipts for the represented dates, then materializes eligible receipts before joining games. This preserves the rule that an ineligible latest receipt withholds the corresponding evidence. The authoritative view, game and peer fingerprints, historical source bindings, measurement exceptions, projection revision checks and row-level security still apply.

| Product-role EXPLAIN ANALYZE on the same fully populated database | Reviewed reader | Final reader |
| --- | ---: | ---: |
| Aggregate execution | 2,629.874 ms | 792.443 ms |
| Receipt eligibility index probes | 1,472 | 32 |
| Rows from selected game markers | 46 | 46 |
| Official qualified pitches | 1,044 | 1,044 |
| Projected tracking pitches | 732 | 732 |

The final plan evaluated the projection's row policy once across the 372 eligible receipts, taking approximately 483 ms. It used 1,044 indexed pitch lookups. The query requires no new index, schema, permission or writer change. Five isolated selections and their five location responses had identical canonical JSON hashes on the prior and final readers. An actual isolated source refusal withdrew Boyd's 33 tracking claims, retained all 33 official pitches, and returned HTTP 409 for his stale detail identity. Separate-reader visibility and rollback were checked.

## Public statistics and latency

Eleven live regular-season, postseason, combined, traded-club, recent-appearance, pitch-type, batter-stance, before-count, after-count and location reads returned HTTP 200 and matched the product-role selection identities and coverage. The stale Blackburn combined selection returned HTTP 409. Ten aggregate reads and one expanded location read used two SQL statements each in the instrumented production-database harness. The public HTTP requests were timed separately.

| Live selection | Official qualified pitches | Projected tracking pitches | JSON bytes |
| --- | ---: | ---: | ---: |
| Chavez, 2024 regular | 1,044 | 732 | 20,015 |
| Blackburn, 2025 Mets | 424 | 351 | 14,551 |
| Blackburn, 2025 Yankees | 242 | 242 | 12,797 |
| Blackburn, 2026 postseason | 62 | 0 | 9,497 |
| Blackburn, 2026 combined | 1,267 | 574 | 27,168 |
| Boyd, game 775326 | 33 | 33 | 7,865 |

The first post-deployment Chavez request took 2.78 s. Three subsequent public requests took 1.037, 1.050 and 0.888 s. Boyd's repeated requests had a 0.715 s median. The 11-selection sweep ranged from 179 to 2,781 ms and 1,096 to 27,168 bytes. These measurements describe individual samples and include network latency.

Game 775326 matched independent calculations from the original retained MLB and Savant evidence across all 12 pitchers, 313 official pitches and 42 pitcher/classification groups. Four automatic calls were excluded. CSW was 106/313, contact 103/164, chase 64/166, in-zone contact 75/100, out-of-zone contact 28/64 and hard hit 15/43. The live checks also compared pitch usage, release velocity, release position, spin, axis distributions and L/R before-pitch filters. Missing tracking and undefined denominators retain their existing qualifications. Decision X restrictions continue for normalized horizontal movement, arm-side movement, gravity-inclusive vertical break and induced vertical break.

## Projection, integrity and continuity

The production projection contained 1,321,088 rows in 259,448,832 bytes including indexes. The accepted population covered 372 qualified daily receipts, with 1,260,857 matching selected qualified throws across 36,551 appearances and 4,508 games. The previous transition measured 10.66 GB free after population. This reader release added no schema, storage objects or data acquisition. Field-specific tracking counts and exceptions are in the [transition report](PRODUCTION_TRANSITION_REPORT.md).

The Phase 1 check matched all 63,511 signatures for 1,101 pitchers. Accepted Phase 2 counts reconciled by season, competition and field, including 2,136,550 qualified pitches. All 40 held batter-outcome dispositions matched. Account, follow, subscriber and immutable publication checksums matched. The product role retained read-only projection access and lacked raw-source access and projection execution or write privileges. The exclusive writer and recovery operator were preserved. Signed recovery validated the 39-entry publication chain from edition 5891 to root 5849 for all 30 clubs. Live 2027 competitive-season verification remains outstanding.

## Live browser verification

At 1,440 px in Chromium and 390 px in WebKit, Overview made zero Arsenal requests. Selecting Arsenal loaded one aggregate. Expanding locations issued one detail request. Both browsers showed 533 Chavez cutters and CSW of 202/732, contained the page width, preserved the identity header, and restored tabs with Back and Forward. Workload, Performance and Game Log loaded successful responses. The existing Team Board separately returned its governed offseason freshness HTTP 503. [Desktop](production/desktop.png) · [Mobile](production/mobile.png) · [Measurements](production/measurements.json)

## Release checks and final disposition

All nine required jobs passed in each repository for the exact candidate revisions and again on their production branches. The first runs gated promotion; GitHub triggered the production-branch runs automatically. [Private candidate CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49070324361) · [Application candidate CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49070324214) · [Private release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49072289492) · [Application main CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49072481594)

After frontend promotion, ordinary scheduled writer execution `crn-daaer0e7bikc7388ghag-29952345` completed successfully. Signed recovery and account and publication checksums verified again after that run. PP-06 production acceptance is complete.
