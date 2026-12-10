# Game Log API and filters

`GET /api/bullpen/pitchers/{internalId}/appearance-filters` retains its PP-03 competition and scope contract. The tab uses the latest qualified season for the selected population by default. Dates initially span that season's recorded bounds. “By date” initially selects up to the last 30 calendar dates ending at the last recorded outing. Both native date controls use the same WebKit date style as Workload. Competition defaults to competitive, appearances to all and club to all. Club always means confirmed team at appearance.

`GET /api/bullpen/pitchers/{internalId}/appearances` retains `recorded_appearances_v1`. The Game Log passes explicit inclusive `from` and `through` official baseball dates and, in season mode, `season`. API callers omitting both a season and dates retain the publication-anchored 30-day default. Requests allow at most 366 inclusive dates and cannot cross a specified season boundary. Existing `window`, `recent`, `anchor_snapshot_id` and PP-02 incompatibility rules continue to apply.

| Parameter | Values and effect |
|---|---|
| competition, scope | regular / postseason / competitive and all / relief |
| team_id | Positive club ID. PP-02 excludes unresolved or conflicting sides for club-scoped reads. |
| opponent_id, venue | Optional positive opponent ID and home / away. Require qualified game-side values. Either is incompatible with recent-N selection. |
| sort | date_desc (default) or date_asc. Both use official game ID in the same direction to break ties. |
| limit, cursor, selection_id | Default 25 rows, maximum 50. Pass the returned continuation with exactly the same selection. A previous page reuses its recorded starting cursor. |

The response adds `options.opponents` and `options.venues` from qualified rows after season/date/competition/scope/club selection and before optional opponent/venue filtering. The fields are evidence-backed choices. Their intersection can be empty. Options never depend on the current page. `counts.attribution` describes original candidates. Context-filtered requests add `outside_context` and its exclusion count. `counts.qualified`, `counts.known`, `summary` and pagination describe the final selection.

`summary` includes distinct `pitching_days`, integer `outs`, baseball-formatted `innings`, `pitches`, `batters_faced` and `average_pitches` per appearance (one decimal). A pitch or BF total requires known values for every selected outing. Zero selected rows yield zero days and appearances and null statistical totals. All aggregates and the selection fingerprint use the complete qualified SQL population. Only the requested page is serialized.

The frontend uses the existing query string and browser history. Its parameters are `logSeason` (recorded year or `dates`), `logFrom`, `logThrough`, `logCompetition`, `logScope`, `logClub`, `logOpponent`, `logVenue` and `logSort`. Selecting a new population clears dependent bounds and filters. Changing filters restarts pagination and closes detail. Malformed, duplicated and unsupported named Game Log filters produce an explicit error/reset state. The UI exposes no leverage or export control.

Invalid API parameters or cursors return 400, a missing pitcher returns 404, and a changed selection or incompatible publication anchor returns 409. A changed continuation offers a restart at page one. Responses use the existing no-store policy. The selection fingerprint covers the normalized filters, pitcher identity, counts and ordered recorded evidence. An anchor is a date boundary, not an immutable copy of pitching facts.
