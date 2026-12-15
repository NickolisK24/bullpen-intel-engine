# Competitive Season Simulator

Work from the application feature worktree. CSS uses the existing Flask app, Vite frontend, Alembic migrations, Sync V3 roles, acquisition queue, retained sources, generation builder, board recovery, publisher and public edition verifier. The fixture boundary supplies MLB-shaped responses and a represented date. The only product bootstrap is a synthetic predecessor edition built by the existing disposable handoff fixture.

## Local setup

Use **separate, clean local checkouts** of the Sync V3 execution repository at the writer and reader revisions below. The shell launcher drops ambient service settings. Use PostgreSQL 17 binaries, Node with the project's locked frontend dependencies and a Python 3.11 environment containing the writer's backend requirements and requirements-dev. Browser tests use the project's Playwright Chromium. Install dependencies ahead of offline operation.

```sh
export CSS_WRITER=/path/to/writer-857a3bab
export CSS_READER=/path/to/reader-a410653d
export CSS_PYTHON=/path/to/python-3.11-venv/bin/python
export CSS_PG_BIN=/path/to/postgresql17/bin
(cd frontend && npm ci --offline --no-audit && ./node_modules/.bin/vite build --mode css)
ops/css/css init --seed 17 --opening 2026-06-01
ops/css/css sync
ops/css/css facts
ops/css/css next-day
ops/css/css start
```

The local UI is at http://127.0.0.1:5179/ and the league API is at http://127.0.0.1:5179/api/bullpen/team-states. Stop the foreground server before running qualification or reset. The UI requires a build without external API overrides or dotenv files. The API runs with a read-only database session. The application uses its own publication selection rules.

```sh
ops/css/css test --seed 17 --opening 2026-06-01
node ops/css/browser.cjs  # against an already running CSS frontend
ops/css/css reset
```

Use a fresh simulator for the full default qualification. The first morning represents day 15. Each successful advance introduces one more day's finals. A failed qualification exits nonzero. Read the JSON output for the first failed assertion. The private worktree-specific directory under the system temporary directory retains report.json, facts.json and qualification.json until reset. Snapshot IDs, receipt IDs and the database system identifier are runtime identifiers. Baseball identities and fixtures are seed/date bound.

The private cluster has no TCP listener. The name postgres and the owner role postgres are required by the existing handoff contract. Each runtime role logs in over the private Unix socket. Reset compares the on-disk and live system identifiers before removing the CSS cluster. The actual writer is pinned to 857a3babf9682a2c8938899378cf9450508f8e46 and the reader to a410653ddb2c6d0449426cc5beeb7958cf0602e2.

## Verification scope

The independent checks compare ordered official box rows with canonical identities and lines, seven fields per projected team/game split, active and 40-man membership, pitcher windows, and last relief appearances. Source scenarios include a trade, injury, recall, activation, short starts, extra innings, an off-day and a doubleheader. Targeted upstream regressions exercise a corrected final and conflicting or incomplete source lines in their own fixture universe. Browser navigation and qualified competitive data delivery are separate results.

Use `ops/css/css fixtures` to run transport determinism, pitching-event ownership, roster movement and isolation guards without starting PostgreSQL. Use `--days N` on initialization and full qualification to lengthen the default 14-day history. `ops/css/css retry` retries qualification of the currently represented morning using the retained local records. Full qualification writes a short summary.md and a machine-readable qualification.json in the private cluster directory. The frontend clock and simulation indicator are injected by the loopback wrapper.

## Reproduce the June 16 delivery failure

On the June 16 simulator, run `ops/css/css roster-witness --morning 2026-06-15` to compare the 120 authoritative views with the retained confirmations. The later confirmation qualifies a successor edition. The earlier writer failure is preserved in qualification-result.json.

With the local frontend running, `ops/css/css delivery-check` checks each frozen team comparison against the identity-bound Team Board details API. It exits nonzero on a mismatch. On reader a410653d, the compact Team Board projection omits the publication comparison identity. The details endpoint withholds all 30 comparisons even though their frozen carriers contain 150 events. See the Arizona Team Board's What Changed section for a visible example.

`ops/css/css offseason` exercises the four-win World Series transition in a separate disposable cluster. It checks the competition evidence for all clubs before and after the deciding game.
