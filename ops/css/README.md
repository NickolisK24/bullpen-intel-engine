# Competitive Season Simulator

Work from the application feature worktree. CSS uses the existing Flask app, Vite frontend, Alembic migrations, Sync V3 roles, acquisition queue, retained sources, generation builder, board recovery, publisher and public edition verifier. The fixture boundary supplies MLB-shaped responses and a represented date. The only product bootstrap is a synthetic predecessor edition built by the existing disposable handoff fixture.

## Local setup

Start in a fresh BaseballOS application checkout. Use Git credentials with read access to the Sync V3 repository, Python 3.11, Node/npm, and PostgreSQL 17 with its `pg_config` on PATH. The setup below puts two ordinary Git checkouts and a Python environment alongside the application. Use an empty sibling directory the first time. The dependency installation needs network access or populated package caches. Simulation runs locally.

```sh
export CSS_DEPS="$(cd .. && pwd)/baseballos-css-deps"
mkdir -p "$CSS_DEPS"
export CSS_WRITER="$CSS_DEPS/writer" CSS_READER="$CSS_DEPS/reader"
export CSS_PYTHON="$CSS_DEPS/venv/bin/python"
export CSS_PG_BIN="$(pg_config --bindir)"
repo=https://github.com/NickolisK24/baseballos-sync-v3-execution.git
checkout_css_revision() {
  git init -q "$1" &&
    git -C "$1" fetch --depth 1 "$repo" "$2" &&
    git -C "$1" checkout -q --detach FETCH_HEAD &&
    test "$(git -C "$1" rev-parse HEAD)" = "$2"
}
checkout_css_revision "$CSS_WRITER" 81b784e1965d1c81a4a1d0c12aaf2b12067873d4
checkout_css_revision "$CSS_READER" d8db042bc9282ffc6dd16ff15467c5cd7ef6b3c2
python3.11 -m venv "$CSS_DEPS/venv"
"$CSS_PYTHON" -m pip install -r "$CSS_WRITER/backend/requirements-dev.txt"
(cd frontend && npm ci --no-audit && ./node_modules/.bin/playwright install chromium && ./node_modules/.bin/vite build --mode css)
ops/css/css test
ops/css/css start
```

The default test initializes the disposable cluster and exercises both mornings. For manual operation on a fresh simulator, use `ops/css/css init`, `ops/css/css sync` and `ops/css/css next-day`. Only the explicit CSS launcher sets the simulation environment. Ordinary API, worker and frontend entry points have no CSS startup hook. The launcher discards ambient service credentials. Set `CSS_HTTP_PORT` before running the commands if port 5179 is occupied.

The local UI is at http://127.0.0.1:5179/ and the league API is at http://127.0.0.1:5179/api/bullpen/team-states. Stop the foreground server before running qualification or reset. The UI requires a build without external API overrides or dotenv files. The API runs with a read-only database session. The application uses its own publication selection rules.

```sh
ops/css/css test --seed 17 --opening 2026-06-01
node ops/css/browser.cjs  # against an already running CSS frontend
ops/css/css reset
```

Use a fresh simulator for the full default qualification. The first morning represents day 15. Each successful advance introduces one more day's finals. A failed qualification exits nonzero. Read the JSON output for the first failed assertion. The private worktree-specific directory under the system temporary directory retains report.json, facts.json and qualification.json until reset. Snapshot IDs, receipt IDs and the database system identifier are runtime identifiers. Baseball identities and fixtures are seed/date bound.

The private cluster has no TCP listener. The name postgres and the owner role postgres are required by the existing handoff contract. Each runtime role logs in over the private Unix socket. Reset compares the on-disk and live system identifiers before removing the CSS cluster. The actual writer is pinned to 81b784e1965d1c81a4a1d0c12aaf2b12067873d4 and the reader to d8db042bc9282ffc6dd16ff15467c5cd7ef6b3c2.

## Verification scope

The independent checks compare ordered official box rows with canonical identities and lines, seven fields per projected team/game split, active and 40-man membership, pitcher windows, and last relief appearances. Source scenarios include a trade, injury, recall, activation, short starts, extra innings, an off-day and a doubleheader. Targeted upstream regressions exercise a corrected final and conflicting or incomplete source lines in their own fixture universe. Browser navigation and qualified competitive data delivery are separate results.

Use `ops/css/css fixtures` to run transport determinism, pitching-event ownership, roster movement and isolation guards without starting PostgreSQL. Use `--days N` on initialization and full qualification to lengthen the default 14-day history. `ops/css/css retry` retries qualification of the currently represented morning using the retained local records. Full qualification writes a short summary.md and a machine-readable qualification.json in the private cluster directory. The frontend clock and simulation indicator are injected by the loopback wrapper.

## Verify June 16 comparison delivery

On the June 16 simulator, run `ops/css/css roster-witness --morning 2026-06-15` to compare the 120 authoritative views with the retained confirmations. The later confirmation qualifies a successor edition. The earlier writer failure is preserved in qualification-result.json.

With the local frontend running, `ops/css/css delivery-check` checks each frozen team comparison against the identity-bound Team Board details API. It exits nonzero on a mismatch. The June 16 run delivered all 30 frozen comparisons with five events each. Open the Arizona Team Board to see Ellis Ashford-AZ11 move from Watch Arm to Limited Rest. The snapshot represents games through June 15 and compares against the previous edition through June 14.

`ops/css/css offseason` exercises the four-win World Series transition in a separate disposable cluster. It checks the competition evidence for all clubs before and after the deciding game.
