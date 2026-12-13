# Arsenal design implementation

The original fourth conceptual image guided the selected-period comparison, pitch-colored composition, measured characteristics, trends, location, observed outcomes, deployment and methodology sections. The persistent BaseballOS header continues to describe the current roster and workload context. Historical selections affect only the Arsenal panel.

The shared appearance filter controls retain their native date inputs, evidence-based options and season-completeness labels. Pitch type and recorded after-count options come from the selected evidence. Recent outings and calendar comparisons are encoded in the URL. The tab uses the existing fetch cancellation and stale-response guards.

The default chart shows monthly measured values as discrete observations. Horizontal spacing follows represented calendar months, including gaps. Its selector includes pitch usage, velocity, spin, extension and volume. The composition bar and all charts reuse Game Log colors. The characteristics table expands for ranges and sample counts; the velocity distribution is an accessible disclosure. A counted map shows the leading pitch type and occupancy of each displayed half-foot cell. Expansion fetches up to 240 paired positions with available native spin axes and batter-specific vertical limits. The sample is also available as a table.

The shell loads Overview by default. Direct navigation uses `?tab=arsenal`. On first selection the frontend loads its module, the existing appearance catalog and one aggregate. A location request occurs on expansion. The shared shell stays mounted through browser Back and Forward. Desktop and mobile retain native controls, contained tables, selectable chart metrics, explicit units and keyboard-accessible disclosures.

[Expanded tracking desktop](tracking-desktop.png) · [Expanded tracking mobile](tracking-mobile.png) · [Desktop](desktop.png) · [Mobile](mobile.png) · [Calculation reference](ARSENAL_CALCULATIONS_AND_COVERAGE.md)

## Changed implementation files

**Private backend**

- `backend/api/pitcher_appearance_ledger.py`
- `backend/scripts/project_arsenal_tracking.py`
- `backend/sql/review/arsenal_tracking.sql`
- `backend/tests/test_sync_v3_arsenal.py`
- `backend/scripts/verify_arsenal_retained_game.py`
- `backend/services/pitcher_arsenal.py`
- `backend/services/pitcher_arsenal.sql`
- `backend/services/pitcher_game_detail.py`
- `backend/tests/test_pitcher_appearance_ledger.py`

**Application**

- `frontend/src/components/bullpen/GameLogTables.jsx`
- `frontend/src/components/bullpen/PitcherArsenal.jsx`
- `frontend/src/components/bullpen/PitcherDetail.jsx`
- `frontend/src/components/bullpen/gameLogDetail.css`
- `frontend/src/utils/api.js`
- `frontend/tests/browser/pitcherArsenal.spec.mjs`
- `frontend/tests/browser/pitcherProfile.spec.mjs`
- `frontend/tests/browser/pp06-fixtures/tracking.json`
- `frontend/tests/browser/pp06-fixtures/cutter.json`
- `frontend/tests/browser/pp06-fixtures/locations.json`
- `frontend/tests/browser/pp06-fixtures/recent.json`
- `frontend/tests/browser/pp06-fixtures/summary.json`
