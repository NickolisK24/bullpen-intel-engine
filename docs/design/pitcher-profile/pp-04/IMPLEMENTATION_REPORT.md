# PP-04 Game Log

The third active pitcher module opens at `/pitcher/{id}?tab=game-log`. The current identity shell stays mounted. The default Overview makes its existing profile request. Game Log loads its module, pitcher-specific filter catalog and bounded first page on selection. A date button expands one official game beneath its row. A second selection opens its batter or pitch sequence.

## Release boundaries

| Authority | Independently observed production baseline | Review branch | Implementation commit |
|---|---|---|---|
| Vercel frontend, baseballos.app | a88566123e399084cec458e7f92a456be43aacb7 | codex/pp04-game-log | e370cf987b160d1e823f584be3e8a3cdacc70314 |
| Private Render API | e7dc8dd32fa87e137a06954f0e855271da790ce3 | codex/pp04-game-log | 0ee3734549a0241bc790272519886d51fc36851e |
| Scheduled Sync V3 writer | 300e846642b5644a133bfd904ce3caf7d74247fc | Existing authority | Existing release |

The Vercel alias lookup and the two Render live-deployment records confirmed these baselines before implementation. Render returned API deployment `dep-dccv5j8u01pc73e3l260` and scheduled writer deployment `dep-dcbkdiuk1f9s738nib5g`. The package is ready for founder review. On approval, integrate the private API first, verify the additive summary and selected-game read, then release the frontend. Existing callers retain date-descending defaults and the existing selection identity for equivalent default filters. This package has no migration, provider dependency, publisher change or writer release.

## Capability decisions

| Area | Delivered | Evidence boundary |
|---|---|---|
| Ledger | Official date, historical club, opponent, venue, IP, pitches, BF, R, K, BB and qualified save/hold/blown save. Optional outs, hits, ER, HR, HBP and WP. | Unknowns remain visible as dashes. Decisions require positive evidence. The expanded row supplies game type, role and game ID. |
| Workload | Full-population counts, distinct dates, recorded outs, IP, pitches, BF and average pitches. | Missing measurements suppress the affected total. Interval means full calendar days between adjacent **selected** outings. A filter can omit intervening work. |
| Game detail | Final score from a matching team perspective, governed regular-relief entry inning, score margin, recorded leverage and inherited counts where qualified. | Entry outs, entry baserunners and a leverage filter are withheld. The implementation does not estimate leverage or assign an unverified physical session. |
| Sequences | Official play order, MLB batter identity, recorded outcome and event state, change of stint, observed pitches in a PA, pitch type, measured start speed, reported calls, after-count and paired plate-location markers. | Observed pitches can belong to a different pitcher than the terminal matchup. Play outs and runs charged to an individual batter or pitcher, count before pitch, normalized movement and expected statistics are withheld. |
| Season history | Reuses the PP-03 pitcher-specific catalog and PP-02 exclusions. | An appearance receipt does not certify pitch measurements. Whole-postseason and combined completeness remain separately audited. |

The accepted data closeout established 63,511 qualified competitive appearances. It verified 2,263/2,348 regular seasons, 407/407 played round targets, 225/225 whole postseasons among pitchers with recorded postseason appearances and 765/2,350 combined seasons. PP-04 uses the existing population with its resumption, zero-work and competition rules. These are dated closeout figures. This package used bounded comparisons rather than repeating the census.

## Changed files

- Application: `frontend/src/components/bullpen/PitcherDetail.jsx`, `PitcherGameLog.jsx` in the same directory, and `frontend/src/utils/api.js`.
- Application tests: `frontend/tests/browser/pitcherProfile.spec.mjs`, `pitcherGameLog.spec.mjs` and the two `pp04-fixtures/example-*.json` public/review reader replays in that directory.
- Private API: `backend/api/pitcher_appearance_ledger.py` and `backend/services/pitcher_appearance_ledger.{py,sql}`.
- Private detail and shared deployment logic: `backend/services/pitcher_game_detail.py`, `pitcher_appearance_context.sql`, `pitcher_workload.py` and `pitcher_workload.sql`. The existing workload context CTE was extracted for reuse.
- Private tests: `backend/tests/test_pitcher_appearance_ledger.py`. Review documentation, measurements and screenshots are in this directory.

Planning references include the Game Log mockup, the capability matrix GL rows, the assessment, gap register and blueprint, the December 9 inventory and subsequent production receipts, the Founder Field Guide and canonical bullpen/product standards. PP-01 owns the shell, PP-02 owns the appearance population and PP-03 owns evidence-backed filter semantics. See the [ledger contract](GAME_LOG_API.md), [detail contract](APPEARANCE_EVIDENCE.md) and [verification report](VERIFICATION.md).
