# Recorded Arsenal API

`GET /api/bullpen/pitchers/{id}/arsenal` describes one internal pitcher within the existing PP-02 appearance selection. The candidate sends no SQL writes, provider requests, publication payloads or private source bodies. Historical club is the club represented in the game.

| Parameter | Selection |
|---|---|
| season, from, through | Existing PP-02 inclusive official baseball dates. A season defaults to January 1 through December 31. A date-only selection spans at most 366 dates. Without season or dates the default is the existing publication-anchored last 30 dates. The UI defaults to the latest evidence-backed season and its recorded boundaries. |
| competition, scope, team_id | competitive (default), regular or postseason. All appearances (default) or relief. Optional confirmed historical club. |
| recent | Most recent 1–100 **selected appearances** before evaluating pitch evidence. Descending baseball date, then official game identity. The UI offers 5, 10 and 20. |
| compare | Last 5 (default), 10 or 20 selected appearances, or days7, days14, days30 ending on the inclusive through date. The comparison is a subset of the same baseline. |
| type | Exact official MLB pitch code observed in the selection. An absent code yields an empty pitch sample. Counts and percentages retain the comparison population across types. |
| count_after | Official recorded balls-strikes **after** the throw, including terminal counts. A selected count admits only known matching values. Pre-pitch situations require a separate witness. |
| stance, count_before | Matched Savant L/R stance and recorded pre-pitch balls-strikes (0–3 balls, 0–2 strikes). Both filters intersect with count_after and the selected appearance population. Missing source fields cannot match. |
| section, selection_id | Summary by default. Locations requires the summary identity and returns up to 240 paired coordinates. A summary may also be checked against a supplied identity. |

The existing appearance-filter endpoint supplies seasons, clubs, date bounds and receipt labels. Arsenal supplies observed pitch codes, stances, before-count and after-count options. Repeated or malformed parameters, unsupported keys and invalid windows return 400. An unknown pitcher returns 404. A changed selection returns 409 and the location control reloads the parent sample. A valid empty selection returns 200 with counts and nullable measurements.

## Response

Every response carries the pitcher, normalized filters, recorded-facts context, method, selection identity and appearance coverage. The summary adds the following groups.

- `summary` and `types_summary` contain official qualified throw counts, velocity samples and range, measured means, type counts, baseline and recent usage, and percentage-point difference. The type label comes from the official observations.
- `coverage` reports selected appearances, known official totals, their sum, appearances with a complete pitch sequence, qualified thrown pitches and first/last recorded dates. This describes the parent appearance selection before pitch or after-count filters.
- `mix_denominator`, `recent_denominator`, unknown counts and `recent_appearances` describe the selected comparison. Unknown type or an empty denominator withholds the percentage.
- `months`, `distribution` and `innings` describe observed calendar-month samples, two-mph velocity bins and official pitch counts by inning and type.
- `location_cells` contains occupied half-foot cells in the displayed range and each cell's leading pitch type. `paired_locations` counts all finite coordinate pairs. The expanded `points` response samples across the full range by a deterministic hash of game, PA and play-event index.
- `outcomes` contains six matched-call metrics plus chase, in-zone contact, out-of-zone contact and hard-hit, raw numerators, eligible denominators, percent, matched throw count and unmapped call count. `batted` and `trajectories` describe a separate official in-play population. The exception counters describe cross-provider classification and speed exceptions on bound daily evidence. `sample_appearances`, `matched_appearances` and `unknown_after_count` expose appearance and count coverage.
- Statistical nulls serialize as JSON null. No raw source records, operational receipt IDs, raw payloads or restricted movement fields are exposed.

The query uses one repeatable-read snapshot. The identity covers the pitcher's identity, effective filters, comparison, ordered appearance facts, qualified game fingerprints and relevant matched-date revisions. Older detail requests fail closed after a relevant correction. The response has HTTP no-store semantics. An identity validates a current recorded read and does not provide historical publication retrieval.

The current method is `arsenal_v2`. `tracking_coverage` counts fields before pitch-level filters. `projected_pitches` counts selected throws carrying the read projection. An empty projection leaves official aggregates usable. The four additional rates return numerator, denominator, unresolved count and nullable percent. `axis_bins` counts native spin axes by type in 30-degree intervals. Release height and side means have independent sample counts. Expanded points include the paired batter limits, native axis and represented date when qualified. The selection fingerprint includes projected field values and underlying receipt revisions.
