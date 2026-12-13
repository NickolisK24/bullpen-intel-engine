# Phase 3 barrel classification and situational performance release

Performance and Arsenal now serve provider-classified barrel rates from the same receipt-bound evidence. Performance groups credited terminating throws by batter side, pitch type, count before the pitch, inning and fielding-team score state. Phase 3 remains open for the outstanding reference-data decisions.

| Production component | Exact revision |
|---|---|
| Render API | 6b8714bfca1cc018136afc1c24a2e5e005aa9f7f |
| Vercel application | a9aa7d33d6385f459ab25b9aa4be8421e7a7bd18 |
| Scheduled Sync V3 writer | a5a6c60e7c1f19e0decad60f1e482f2ec100a923 |
| Compatible recovery operator | 560f9608913059e689456fd2fdb761a6e84388e5 |

The frontend release applies the four files from approved commit 22fd6b7b167ea318b4fa71bdfbde1b4cdee8f256 onto the production main branch. The full frontend tree matched the approved tree. The API deployment was dep-dcfaskl6e07s73c58lsg, the writer deployment was dep-dcfaed0m7kps73dodbr0 and the frontend deployment was dpl_6JW2DfLzyLyc58UBYd2kQq6VaTEx. Public API verification passed before the frontend promotion.

## Historical evidence

| Observed population | All qualified daily receipts | Rows matched to selected pitcher/game/club with complete pitch count |
|---|---:|---:|
| Tracking rows | 1,321,088 | 1,260,857 |
| In-play pitches | 231,296 | 220,363 |
| Classified batted balls | 230,449 | 219,548 |
| Classified barrels | 18,969 | 18,011 |
| In-play pitches lacking classification | 847 | 815 |
| Projected terminating outcomes before reader checks | 338,605 | 323,035 |
| Projected terminal score margins before reader checks | 338,019 | 322,480 |

The selected tracking population spans 4,508 games and 36,551 appearances. Separate official evidence still qualifies 2,136,550 pitches. A null barrel indicator remains unknown. A false indicator represents a classified non-barrel. A zero eligible denominator returns null. The public situational reader applies the current outcome review and official credited play after projection. Field-specific samples may differ across splits.

Population committed 372 separate retained-date transactions. It enriched 338,684 existing rows and created zero additional pitch rows. A readback on receipt 106043 initially stopped when PostgreSQL's float text output rounded eight existing strike-zone values. Reading the same 4,397 rows with round-trip precision reproduced every protected field exactly. The population subsequently used transaction-local full-precision output. The qualification and equality checks stayed intact.

Relation size including indexes increased from 259,448,832 to 316,235,776 bytes, a growth of 56,786,944 bytes. Index growth was 6,701,056 bytes. The infrastructure dashboard measured 21.38 GB used before population and 21.43 GB afterward on a 32 GB allocation. The final 10.57 GB of physical headroom exceeded the 6 GB safeguard. These are database-wide dashboard readings, with ordinary synchronization continuing throughout. [Measured coverage and gates](production/release-measurements.json)

## Statistical and browser verification

The independent oracle compared original retained MLB plays and Savant classifications against 12 live Performance contact responses and the corresponding 12 Arsenal summaries for game 775326. Both consumers agreed for every pitcher. The slate returned 313 official throws and 78 batters faced, including an automatic intentional walk. Exactly 77 outcomes had a credited terminating throw. Four of 43 classified batted balls were barrels (9.30%). Each bucket's credited plate appearances, hits, walks and strikeouts matched the retained control.

Jesse Chavez's 2024 regular-season selection returned 1,044 qualified pitches, 189 in-play pitches, 188 measured exit velocities, eight barrels among 125 classifications (6.4%), and 45 hard-hit balls among 125 eligible observations (36.0%). The public reader credited 177 terminal plate appearances out of 264 batters faced. An older real selection identity returned HTTP 409 while the qualified official pitch count remained 1,044. Game 822934, held at PA index 26, returned zero credited terminal outcomes for the affected pitcher's game selection and an undefined barrel percentage. [Stale selection](production/stale-public.json) · [Held outcome](production/held-live.json)

Two SQL statements served each of the five measured contact selections, including both historical clubs, postseason and combined competition. Three served each base Performance selection. Chavez's contact aggregate took 735.65 ms in PostgreSQL under EXPLAIN ANALYZE. The application measurement through the production database role took 1,624 ms including connection and transport and returned 3,652 bytes. The 12 live postseason contact requests took 605–1,984 ms and returned 1,477–2,990 decoded bytes. These ranges describe individual measured requests. [Measurements](production/release-measurements.json)

Production Chromium at 1440 px and WebKit at 390 px verified the default Overview, lazy contact loading, all five split selectors, retained Performance counts and usable table scrolling. Opening Overview made zero Arsenal requests. Expanding the profile made one, and switching among the five splits reused that response. Twelve isolated desktop/mobile regression cases also passed. [Desktop](production/contact-1440.png) · [Mobile](production/contact-390.png)

The production Arsenal view also rendered Boyd’s known zero barrels among two classified balls in Chromium and mobile WebKit. All nine hosted checks passed for each approved component and the frontend integration revision. Both production-branch workflows finished successfully. One API PostgreSQL shard hit the workflow time limit at 96% on its first release-branch run and passed on a targeted retry. [API CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49122858724) · [Frontend CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49123075600)

## Integrity and recovery

The exclusive transition preserved the 15-minute synchronization schedule. Fresh rehearsal verified signed recovery and the inverse transition. The replacement completed its first ordinary offseason run (Render run crn-daaer0e7bikc7388ghag-29952855) and signed recovery linked the published edition to the accepted predecessor across all 30 clubs. Account, follow, subscriber and immutable-publication checksums matched. The established Phase 1 verification matched all 63,511 appearance signatures and corresponding checkpoint revisions. The per-season Phase 2 comparison matched the accepted official coverage. All 40 adjudicated batter outcomes matched.

Only the three approved nullable columns and reviewed population behavior were installed. Owners, grants and row security matched the pre-release state. The product API has read access. Only the approved projector runtime role has execution permission on the receipt-bound function. The tested runtime roles lack direct projection writes. Production-equivalent competitive-season replay verified substitutions, withheld ambiguous responsibility, automatic population, source refusal, rollback, stale identities and qualified successor restoration. Live 2027 competitive-season verification remains outstanding. [Rehearsal controls](../contact-attribution/FOUNDER_REVIEW.md)

## Remaining founder decision

Authorize the four isolated Retrosheet archives for independent regular-season FIP calibration, then review the underlying totals, earned-run convention and season reconciliation before enabling FIP. The published data fee is zero and public use requires prominent Retrosheet attribution. No new baseball data or licenses were acquired for this release. [Exact four-request plan](RETROSHEET_FIP_PLAN.md) · [Retrosheet notice](https://www.retrosheet.org/notice.txt)

Retain the holds on wOBA pending rights-cleared seasonal weights, on xFIP pending definition-compatible pitcher fly balls and league HR/FB references, and on official xBA, xwOBA and xERA pending licensed pitcher-season values with their eligibility scopes. The reference register identifies the exact resources and quote requirements. [Remaining reference decisions](REFERENCE_DECISION.md)
