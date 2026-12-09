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
