# PP-05 Performance production closeout

Performance is live as the fourth functional pitcher-profile module. The private API passed the Performance checks and existing profile, workload and ledger comparisons before the application merged to main.

| Component | Deployed revision | Deployment |
|---|---|---|
| Private Render API | `010e5ce52df1b98f1ef40d55b4f77e3b2d639fe2` | `dep-dcdd9te1egvs73bi0b20` |
| Vercel frontend | `522a11d0b5e29a44d0ee71a678c71e226aacaf8e` | `dpl_Ei414MDcrE9cwhcTd49bnJXMwBjt` at baseballos.app |
| Scheduled Sync V3 writer | `300e846642b5644a133bfd904ce3caf7d74247fc` | `dep-dcbkdiuk1f9s738nib5g` |

The reviewed application head was `5d5a6ce465790ea82588c229f6632cd07bcf9b89`. The private diff contained the route, analytical reader and regression tests. The application diff contained the lazy tab, profile and shared-filter integration, browser tests, replays and review documentation. Both production revisions preserve the approved implementation. [Backend PR](https://github.com/NickolisK24/baseballos-sync-v3-execution/pull/7) · [Application PR](https://github.com/NickolisK24/bullpen-intel-engine/pull/1037)

## CI

| Branch | Event | Attempt | Final result |
|---|---|---:|---|
| release/pp05-performance | push | 1 | [9/9 jobs](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48585067730) |
| release/pp05-performance | pull_request | 1 | [9/9 jobs](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48585199270) |
| release/dec6-offseason | push | 1 | [9/9 jobs](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48590495078) |
| codex/pp05-performance | push | 1 | [9/9 jobs](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48585243456) |
| codex/pp05-performance | pull_request | 1 | [9/9 jobs](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48585269368) |
| main | push | 1 | [9/9 jobs](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48595238396) |

## Production calculations

- **Jesse Chavez.** The verified Atlanta 2024 regular-season selection matched both PP-04 ledger pages, with 46 appearances, 190 outs (63.1 IP), 1,044 pitches and 264 BF. The rate used 79 hits plus walks over 190 outs for WHIP 1.25. The last five outings yielded 0.78 (6 over 23 outs), a difference of −0.47. The last 14 calendar days yielded 0.90 (6 over 20 outs). The 42 five-outing trend points matched independent component sums, ending game identities and starting dates.
- **Paul Blackburn.** His 2026 postseason selection contained four Yankees appearances, 18 outs and 62 pitches. Two hits plus walks over 18 outs yielded WHIP 0.33. Four appearances did not supply a five-outing rolling window. His 2025 regular-season club selections preserved seven Mets and eight Yankees game identities.
- For both pitchers, independent checks summed every qualified line and verified each known-field count, counting total, WHIP numerator and denominator, starts and distinct dates. Home/away and opponent partitions reconciled to the same independently grouped lines. The legacy catalog, selection identities and full ledger populations matched their pre-release snapshots. Game detail retained qualified pitch/PA sequences for game 849838 and the explicit detailed-evidence limitations for game 744807. During the before/after comparison, the ordinary publisher advanced edition 5875 to 5876. The latest publication anchor and its dependent Workload selection identity advanced together. The October 28 evidence boundary, workload values, historical selection and selected Overview fields passed parity checks.
- A known zero walk remained distinct from unknown earned runs. Sampled ERA remained withheld. The API rejected an FIP request with HTTP 400 and an incompatible analytical selection identity with HTTP 409. Core rates outside WHIP have positive formula verification on isolated PostgreSQL fixtures; these live examples establish their missing-input behavior. [Calculation definitions](CALCULATIONS_AND_COVERAGE.md) · [Deferred ER finding](DEFERRED_WORK_REGISTER.md)

## User-facing verification

Desktop Chromium and mobile WebKit used the production alias and real read-only HTTP responses. Overview was selected by default and made one profile request. Selecting Performance added two requests (catalog and statistics). Changing the comparison added one statistical request. The initial profile did not load the Performance chunk. Back and Forward restored the recent window. The persistent header retained its DOM identity, roster text and offseason context through historical filter changes. A separately delayed live Performance response confirmed navigation aborted its fetch signal and suppressed stale rendering.

Chavez's season and club controls matched qualified catalog options, including complete-through September 17. Blackburn retained an unverified postseason completeness label while his shell withheld current workload and kept the October 28 evidence date. Both browsers returned from Performance through Workload and the Game Log, expanded the October 7 row and verified the pitch composition table. The first smoke probe matched a date button in the outgoing Workload panel. Scoping the click to the mounted ledger row verified the intended interaction. The mobile document fit the viewport. Native WebKit date text was left aligned and 0.5 pixel(s) from vertical center. Mobile verification used an iPhone viewport in WebKit. [Desktop Chavez](production/desktop-chavez.png) · [Mobile Chavez](production/mobile-chavez.png) · [Offseason Blackburn](production/desktop-blackburn.png)

## Bounded HTTP measurements

Decoded JSON response-body bytes and client-observed elapsed milliseconds. Each row is a single production read. The cancellation probe is excluded from the timings.

| Pitcher ID | Comparison | Split | Historical club | Bytes | ms |
|---:|---|---|---|---:|---:|
| 1434 | last5 | venue | all | 10,138 | 322 |
| 1434 | days14 | opponent | 144 | 33,533 | 223 |
| 722 | last5 | venue | all | 5,232 | 136 |
| 722 | days14 | opponent | 147 | 5,252 | 133 |
| 722 | last5 | venue | 121 | 5,614 | 138 |
| 722 | last5 | venue | 147 | 5,728 | 113 |

## Writer and recovery

The legacy writer login remained disabled and the before/after role fence matched. The database authority remained V3 at the original scheduled writer revision. Render recorded a successful ordinary run at 2026-12-10T16:46:48.165759Z. The successful published edition 5876 retained its 23-link chain to signed root 5849, with receipt `35632cb584feb0f06a89047c724dc8780b872c7a489421a8100ddb82f80ad191`. Verification used read-only authority, receipt and publication-chain checks. No failover, writer redeployment or production data correction was performed. [Measured observations](production/observations.json)
