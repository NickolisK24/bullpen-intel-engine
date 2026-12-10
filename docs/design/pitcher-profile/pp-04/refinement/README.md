# PP-04 presentation review

The expanded appearance stays beneath its highlighted ledger row. Game context and pitch composition use adjacent, content-sized panels on desktop and stack within the mobile ledger. The pitch mix gives type, count, usage, average measured mph and velocity sample size. Its proportional strip, location markers and sequence rows share a pitch-type palette. The native season control displays the year and references the selected season’s existing coverage description immediately below it.

The location plot labels both axes in feet and displays each available x/z pair. The current detail contract has no qualified strike-zone boundaries. The pitch table retains official order, PA, pitch number, type, measured speed, after-count, outcome and both coordinates. The batter table retains official PA order, stint boundaries, MLB batter ID, inning, outcome, observed pitch count and outs at the event. Table regions support keyboard scrolling. Missing values and unavailable sections retain their evidence meanings.

## Screenshots

Local production-build replays at 1440 × 1000 and 390 × 844. Game 849838 supplies seven reconciled pitches across five selected batter events. Recovered game 744807 supplies a qualified pitching line with incomplete detailed evidence.

| View | Desktop | Mobile |
|---|---|---|
| Expanded appearance and pitch mix | [Desktop](desktop-expanded.png) | [Mobile](mobile-expanded.png) |
| Qualified pitch sequence and location | [Desktop](desktop-pitches.png) | [Mobile](mobile-pitches.png) |
| Qualified batter sequence | [Desktop](desktop-batters.png) | [Mobile](mobile-batters.png) |
| Recovered historical appearance | [Desktop](desktop-historical.png) | [Mobile](mobile-historical.png) |

## Verification

The frontend suite passed 1,337 tests. The three profile browser suites passed 24 Chromium cases. Six targeted WebKit cases passed, including mobile and desktop sequences, historical withholding, native date alignment, cancellation, continuation conflicts and browser navigation. Browser verification used local API replays and viewport emulation.

The recorded API sequence matched the preceding review: one profile read on Overview, zero Game Log reads before selection, two reads on selecting Game Log (catalog and ledger), one on expanding a row and one for each newly selected sequence. The presentation reads the same responses. A cold Game Log selection loads one additional static stylesheet alongside the lazy JavaScript.

| Production asset, individually gzipped | Approved baseline | Refined | Delta |
|---|---:|---:|---:|
| Game Log JavaScript | 5,888 B | 6,524 B | +636 B |
| Game Log stylesheet | — | 932 B | +932 B |
| **Lazy Game Log total** | **5,888 B** | **7,456 B** | **+1,568 B** |
| Main JS and CSS | 224,379 B | 224,309 B | −70 B |
| All emitted JS and CSS, including deferred chunks | 235,808 B | 237,307 B | +1,499 B |

Measured by building baseline commit `1f1da4f1d63c62366562f32cdb36cf0857057a6d` and the refined frontend with the same installed dependencies. These are asset sizes, not measured production network transfers. The private API remains at the accepted PP-04 review commit `0ee3734549a0241bc790272519886d51fc36851e`. Production deployment remains pending founder approval.
