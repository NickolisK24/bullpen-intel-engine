# Workload & Deployment API

`GET /api/bullpen/pitchers/{internal_pitcher_id}/workload` returns `recorded_workload_v1`. For example, request `?through=2025-09-27&window=30&team_id=147` for Blackburn (722). A successful reply describes six Yankees outings, 30 outs, 10.0 innings and 144 pitches on the December 9 repaired historical sample.

| Parameter | Meaning |
|---|---|
| window | 3, 5, 7, 14 (default) or 30 inclusive official baseball dates. Start is through − (N−1) calendar days. |
| through | YYYY-MM-DD, inclusive. The profile supplies its governed data-through date unless the user chooses another. Without through or season the API calls the existing scalar publication-anchor selector. |
| season | PP-02 calendar season (1876–9998). Without an explicit through date, use December 31 of the season, capped by an explicitly requested publication anchor. Reject a window crossing the explicit season boundary. The UI’s “By date” setting uses the full trailing window across January 1. |
| competition | competitive (default), regular or postseason, using PP-02 game types. |
| team_id | Optional positive official team ID. Requires resolved appearance-time attribution matching that club. Across all clubs otherwise eligible unknown-club lines may contribute to pitcher totals. |
| scope | all (default) or relief. Unknown starter/relief state is excluded only by the relief filter. |
| anchor_snapshot_id | Optional current published anchor check. The PP-02 date and anchor checks apply. This cannot retrieve an immutable appearance edition. |

**Selection.** The SQL reads PP-02’s qualified lines for one pitcher over at most 30 official dates, honors game identity and session/processing exclusions, and reads normalized play evidence only for eligible game keys. All rows of the selected population are included. Game keys order tied dates deterministically. Within-day chronology is unspecified. The UI preserves its filters under the workWindow, workThrough, workSeason, workCompetition, workScope and workClub search keys when switching tabs or navigating browser history.

**Response members**

| Member | Scope and interpretation |
|---|---|
| pitcher, filters, context | Internal and MLB IDs, normalized selection, recorded_game_facts, a correction-sensitive SHA-256 of the analytical response content, null immutable publication ID. The ID is local to this analytical contract. It does not substitute for a PP-02 cursor or historical citation. |
| summary | Full-window appearances, distinct pitching days, nullable total pitches/BF/outs, display innings, pitches per appearance, per-field known counts, last date and all game IDs on that date. |
| timeline | One entry per selected official game with date, game_pk, nullable pitches, outs and full calendar dates since the preceding selected appearance. First interval is null. |
| patterns | Known relief sample size, consecutive observed days, positively evidenced terminal frequency flags, 4+ out and 25+ pitch outing counts and observed pitch-count denominator. |
| deployment, inherited | Regular-season relief subsample. Each distribution carries its own eligible and known counts. The inherited-runner line requires complete receipt coverage for its entire subsample. |
| movement | Governed comparison of the latest two seven-day evidence windows, if supported. May be null or carry an unavailable reason. Published profile role and its evidence already come from the shell. |
| coverage | Candidate population before qualification, all candidate attribution statuses, exclusive PP-02 exclusion reasons and count of qualified appearances with confirmed processing checkpoints. |
| status | ok or partial for populated workload totals. Partial marks uncertain exclusions or missing workload measurements. Empty is a recorded selection with no qualified outings. Unavailable signals an empty selection with uncertain exclusions. Deployment, inherited-runner and comparison coverage are reported independently. |
| club_options | Team ID to display abbreviation from the existing club directory. It supplies filter labels only. |

**Errors and caching.** Invalid or duplicate parameters use the PP-02 validation rules and HTTP 400. Unsupported keys including arbitrary date starts, page controls and immutable editions receive 400. A missing pitcher yields 404. A missing/changed required anchor or identity race yields 409. All responses use Cache-Control: no-store. The tab fetches on entry and filter change, cancels superseded requests, and compares returned filters and pitcher before displaying results. Browser history restores parameters and can issue a fresh bounded read. No full career, pitch sequence, full publication payload or provider response body is returned.

## Evidence-backed historical filters

`GET /api/bullpen/pitchers/{id}/appearance-filters` supplies navigation metadata for pitcher tabs. It accepts the PP-02 `competition` and `scope` parameters, defaulting to `competitive` and `all`. Unknown or duplicate parameters and invalid populations return 400. An unknown pitcher returns 404. Responses use `no-store`.

The `recorded_appearance_filters_v1` response identifies the pitcher and effective population. Its `groups` contain season, qualified appearance count, first and last qualified official dates, historical team ID and a partial-coverage flag. Zero-qualified groups carry evidence of exclusions but cannot create a season or club option. A null team contributes only to all-club navigation. The `clubs` dictionary labels qualified historical IDs. Database work consists of a pitcher identity read and one grouped projection over PP-02 decisions for that pitcher. No game rows, pitch observations or receipt bodies travel to the browser.

The `season_coverage` dictionary reports the applicable receipt status. Complete coverage is limited to regular-season appearances through the last verified game. The source and stored manifest fingerprints must both match the current chronologically ordered game IDs, dates and starts, including same-date ordering. Unsettled candidates or unresolved attribution/role evidence mark the season partial. A missing applicable receipt leaves completeness unverified. A regular-season receipt cannot certify postseason history. These labels concern appearance history. Workload measurement completeness remains per field.

On tab entry the frontend reads the catalog, then the bounded workload. It rereads the catalog when the pitcher, competition or appearance scope changes. Window, date, club and season changes reuse the loaded catalog. The existing workload endpoint retains its parameters, summary and selection identity semantics. Its `club_options` dictionary now contains only resolved clubs qualified in that window, including eligible alternative clubs when a club filter is active.

The controls offer seasons with at least one qualifying outing for the current scope and club. Season/club selection defaults to the latest qualifying date in that intersection. Before the user chooses an explicit date, clubs support navigation across the selected season. After date selection, the workload window supplies club choices. The date picker spans the first and last qualified appearances, including intervening dates that may yield empty windows. The default By date view can still show the governed profile cutoff outside the recorded span, with a link back to the latest qualified appearance. An unsupported historical link offers a reset. A pitcher without qualified history has no historical season or club choices and a disabled date picker.

Two bounded review reads ran the candidate handler locally against retained production evidence on December 9, 2026. Blackburn returned three seasons (2024–2026), five season/club groups and a 778-byte response. Chapman returned three seasons, three groups and 544 bytes. Each used two SQL statements. Both readings used a read-only connection. The production API role has SELECT access to the existing receipt table. The frontend reads this contract from the private API.

### Reuse across pitcher tabs

Use the pitcher’s appearance-filter catalog as the common navigation contract. Read it on demand for the selected pitcher, competition and appearance scope. Season and club choices, first and last qualified game dates, and the dated coverage receipt describe the recorded appearance population. Keep the current roster and publication context in the persistent shell when the historical selection changes.

Each consuming tab must qualify its own measurements against those selected pitcher/game identities and report its own denominator. For example, a pitch characteristic requires a matched pitch and coverage for that specific measurement. A performance rate requires qualified counts for its numerator and denominator. An archived read requires its original publication identity. An appearance marked complete through a date supplies none of those additional proofs by itself.
