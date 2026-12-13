# Regular-season FIP production closeout

BaseballOS Performance serves independently calibrated regular-season FIP and ERA minus FIP for eligible 2023–2026 selections. The four version-controlled reference records preserve full league components, exact calibration fractions, acquisition timestamps and original archive digests. The public API returned the expected fraction, archive digest, method and attribution for every year. The 2025 API fraction 405138/129225 uses actual recorded league outs and reduces to 135046/43075. [Reference and acquisition evidence](../fip/season-evidence.json)

The information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at "www.retrosheet.org".

## Production revisions

| Component | Revision | Verification |
|---|---|---|
| Render private API | 1d289df6329269bed172148cee07c9a6217ddd85 | Live deployment dep-dcfdnd6tlv9c73d83bj0 |
| Vercel frontend | 60f4d6a631b4c91e0ffa2558d6beb710c40c258c | Ready deployment dpl_GnrhTbvLvKEPvXG3tH9yyPGwSU34 on baseballos.app |
| Reviewed application | 2a34009257faedcff3808b16fdc3f45373b5bed5 | Applied to the preceding production main. Entire frontend tree matches the reviewed revision |
| Scheduled writer | a5a6c60e7c1f19e0decad60f1e482f2ec100a923 | Existing exclusive V3 writer |
| Recovery operator | 560f9608913059e689456fd2fdb761a6e84388e5 | Installed recovery artifact verified against the accepted revision |

The private API went live first. Independent public checks passed before the production frontend branch advanced. Hosted release checks passed on the API, reviewed frontend and exact frontend integration, nine jobs on each. The automatic production-branch run also passed all nine jobs. They covered four PostgreSQL test shards, shard accounting, migrations on CI PostgreSQL, dependency audit, frontend tests and browser quality. [Backend CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49140892740) · [Reviewed application CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49141060789) · [Frontend integration CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49140901036) · [Production branch run](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49143509353)

## Public statistical verification

Independent recomputation from the Retrosheet player lines reproduced the live baseline, recent five and every rolling five-appearance point.

| Selection | Appearances | FIP | ERA minus FIP | Recent FIP | Recent ERA minus FIP | Rolling points checked |
|---|---:|---:|---:|---:|---:|---:|
| Jesse Chavez, 2024 Atlanta | 46 | 4.43 | −1.30 | 1.60 | −0.43 | 42 |
| Paul Blackburn, 2025 Mets | 7 | 4.40 | +2.44 | 5.59 | +3.61 | 3 |
| Paul Blackburn, 2025 Yankees | 8 | 4.37 | +0.91 | 3.01 | −1.89 | 4 |

The postseason, combined competitive and uncalibrated 2022/2027 selections returned an undefined FIP and no calibration. A one-out selection with a refused component returned zero covered appearances. A qualified zero-out appearance returned one covered appearance, zero outs and an undefined rate. A stale pre-release selection identity returned HTTP 409. Its current replacement returned 200. Two isolated regression tests additionally exercised the reference and stale-selection controls. [Verification code](../fip/verify_selections.py)

## Performance and browsers

| Public request | Elapsed ms | Decoded JSON bytes | Statements with production API role | SQL round-trip ms |
|---|---:|---:|---:|---:|
| Chavez 2024 | 1,100 first, 130 repeat with selection identity | 10,841 | 3 | 163 |
| Blackburn 2025 Mets | 109 | 7,050 | 3 | 142 |
| Blackburn 2025 Yankees | 170 | 7,126 | 3 | 127 |
| 2024 postseason control | 92 | 6,410 | 3 | 103 |
| 2026 combined control | 161 | 14,193 | 3 | 178 |

HTTP timings are individual client-to-production observations. The separate SQL timings instrument the same reader against production PostgreSQL through the read-only product role. For Chavez, the server reported 30.497 ms and 82.258 ms execution for the two explained queries. These measurements describe the tested selections, with no percentile or throughput claim.

Production desktop Chromium (1,440 px) and mobile WebKit (390 px) verified default Overview with zero Performance or Arsenal requests, FIP, the ERA difference, the exact attribution, the rolling chart and a single on-demand contact-profile read. Both browsers rendered Chavez's 45/125 hard-hit control, preserved page containment and verified Boyd's postseason Arsenal control of zero barrels in two classified batted balls. [Desktop screenshot](fip-1440.png) · [Mobile screenshot](fip-390.png)

## Integrity and methodology decision

The production comparison covered 63,511 original appearance signatures, 1,101 pitchers, the accepted Phase 2 pitch coverage and 40 held batter outcomes. Production inspection verified the tracking projection at 1,321,088 rows and 372 receipts and identical before/after role permissions, projection function definition and V3 authority. Account and immutable-publication checksums matched. Signed recovery validated the 41-edition chain from 5849 to 5893 across 30 clubs. Ordinary offseason execution succeeded. No production migration, grant, writer change or additional provider acquisition was part of this release. Future seasons require a verified seasonal reference before FIP can qualify.

Phase 3 remains open. The four retained archives support an independently reproducible wOBA proposal. A separate HR-inclusive opportunity model needs a decision on its definition, label and pitcher attribution checks. Official pitcher-season expected statistics still require rights-cleared evidence. [Founder methodology decision](METHODOLOGY_DECISION.md) · [Production verification evidence](production-evidence.json)
