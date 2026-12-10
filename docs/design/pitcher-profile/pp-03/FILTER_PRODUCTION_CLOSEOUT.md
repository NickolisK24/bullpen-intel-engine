# PP-03 filter correction

Production verification on December 9, 2026 (Indianapolis time).

| Surface | Production revision | Release |
|---|---|---|
| Private API | `e7dc8dd32fa87e137a06954f0e855271da790ce3` | [Backend PR 4](https://github.com/NickolisK24/baseballos-sync-v3-execution/pull/4), Render `dep-dccv5j8u01pc73e3l260`, live at 7:32:51 p.m. EST |
| Frontend | `d87892dccca2f6d6588e9eba47e7ebe31ead17a0` | [Application PR 1034](https://github.com/NickolisK24/bullpen-intel-engine/pull/1034), approved head `6fcfb56a51acbaa9bbedc1c50480e06838aa9164`, Vercel `dpl_Dz9e9VbDAGoqcKm1Pu4PyEdYA85K` served by baseballos.app |
| Scheduled writer | `300e846642b5644a133bfd904ce3caf7d74247fc` | Render `dep-dcbkdiuk1f9s738nib5g` |

The API was verified before the frontend merged. Seven bounded pre/post comparisons covered Blackburn and Chapman, historical clubs, regular season and postseason, relief and all outings, and the offseason cutoff. The entire PP-02 response and the PP-03 response outside the corrected club dictionary matched, including selection identities, totals, coverage and deployment. The new club dictionaries matched the confirmed sides in each corresponding all-club ledger window.

Five production filter populations were reconciled against the ledger. For each offered season the qualified count and latest date matched. Each offered club’s first and last dates had a qualified appearance for that team. Blackburn and Chapman each offered 2024–2026. Blackburn’s 2025 choices were NYM and NYY. Selecting NYM set June 2–August 13 as his bounds while his current identity stayed fixed. Chapman’s 2025 choice was BOS, with March 27–September 30 as its bounds.

Chromium verified By date, the October 28 offseason cutoff, an empty initial window, direct historical links, Back and Forward, and reset from an unsupported 1876 link. Opening Overview made zero catalog or workload requests. Each browser fetched the catalog once during the filter journey before the deliberate page reload. Desktop and mobile stayed within the viewport and recorded zero page exceptions. [Blackburn desktop](production-filters/filters-722.png) · [Chapman mobile](production-filters/filters-78.png)

All three coverage states appeared through the live UI. Blackburn’s all-competition seasons displayed “Completeness unverified.” Chapman’s 2025 all-competition season displayed “Partial coverage.” Pitcher 1057’s regular-season receipt supported “Complete through 2026-09-27.” Pitcher 32 showed no historical season or club choices and a disabled date picker. The reusable contract describes how future modules qualify each statistical domain and denominator. [Appearance filters](WORKLOAD_DEPLOYMENT_API.md#reuse-across-pitcher-tabs)

Render’s existing and target schema heads both read `e241f709cd36` under verify-only startup.

The ordinary 7:45 p.m. EST writer run finished successfully at 7:49:53 p.m. (Render event `evt-dccvecfb9u1s73dk42sg`). Read-only checks returned the same exclusive V3 writer revision, role settings and signed predecessor receipt before and after the release.

All six GitHub CI runs passed their nine jobs, including the final API release branch and frontend main. GitHub times below are UTC on December 10.

| Repository | Run | Result | Interval |
|---|---|---|---|
| baseballos-sync-v3-execution | [push · fix/pp03-evidence-filters · 48436884918](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48436884918) | success | 00:07:47 – 00:30:55 UTC |
| baseballos-sync-v3-execution | [pull_request · fix/pp03-evidence-filters · 48436891868](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48436891868) | success | 00:07:49 – 00:26:05 UTC |
| baseballos-sync-v3-execution | [push · release/dec6-offseason · 48440438177](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48440438177) | success | 00:31:08 – 00:46:57 UTC |
| bullpen-intel-engine | [push · fix/pp03-evidence-filters · 48436895487](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48436895487) | success | 00:07:51 – 00:25:39 UTC |
| bullpen-intel-engine | [pull_request · fix/pp03-evidence-filters · 48436903478](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48436903478) | success | 00:07:54 – 00:24:38 UTC |
| bullpen-intel-engine | [push · main · 48440740993](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48440740993) | success | 00:33:12 – 00:48:07 UTC |
