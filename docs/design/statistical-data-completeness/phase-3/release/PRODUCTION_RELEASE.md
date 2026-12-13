# Phase 3 production report

The supported opponent statistics and batted-ball profile are live in Performance. Phase 3 remains open for reference-data rights, field qualification and PA attribution. [Live Chavez selection](https://baseballos.app/pitcher/1434?tab=performance&perfSeason=2024&perfCompetition=regular&perfClub=144)

## Release and storage

| Component | Production revision | Verification |
|---|---|---|
| Render API | `8ccd1a9c69f176b4d2a0f9cacfd2d1679e156d5a` | Deploy `dep-dcf5ojff3r2c73fqnc40`. The change after reviewed `971dce2` registered the new backend tests in the hosted shard manifest. |
| Vercel application | `583518d5b7962acf81d37a1a69bb6c61fe421f3c` | Production deployment `dpl_GK1r1F8rv9FNStZnYhvSHAzkzLt7`. The four reviewed frontend files were integrated onto the production base. Deployment followed live API verification. |
| Scheduled writer | `aa825646130c97968c37dd92319d2961ac57ae84` | Production authority verified. |
| Recovery operator | `ac473ad2b1305aef923fcba4efebaa8327bd87f4` | Installed operator checksum and signed recovery verified. |

Both exact candidates passed all nine required hosted jobs before production writes. The first private CI attempt exposed missing test-shard registration. [Backend candidate CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49086574187) · [Application candidate CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49086582710)

Both post-integration workflows also passed all nine jobs on the deployed commits. [Backend release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49089237004) · [Application main CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49089444146)

The database applied the reviewed scalar allowlist and existing witness-refresh function. The installed SQL artifact had SHA-256 `f57c60e0663fad3b9f7e58a4b6c6414f948e5c48f94c8e6b21cc2dcb818b03a9`. The functions retained the same owners and ACLs. The operator refreshed 4,693 original scopes plus the 6,882 additional authorized boxscore scopes, using existing retained evidence. The first batch required an explicit JSONB argument cast and rolled back before refreshing a scope. The operation yielded the writer lock during contention, then completed in 290 committed batches. Repeating each scope preserved the same observation ID. All 11,577 reviewed artifact fingerprints matched independently, including the two refused scopes outside the refresh.

The three affected relations, including their indexes and supporting storage, grew from 218,480,640 to 247,422,976 bytes, a **28,942,336-byte increase**. The Supabase physical disk display went from 21.35 to 21.37 GB used of 32 GB. The post-release reading left **10.63 GB free** against the 6 GB floor. Dashboard values are rounded and include ordinary database activity. Provider acquisitions were zero.

## Statistical and browser verification

The original screenshot used an isolated fixture with a single complete pitch sequence. Production Performance and its expanded contact module both selected Chavez's 46 eligible 2024 Atlanta appearances. The live contact response reconciled all 1,044 pitches. Of 189 balls in play, 188 had measured exit velocity and 188 had launch angle. Mean exit velocity was 87.09 mph and mean launch angle was 10.74°. Independent tracking evidence qualified 125 for hard-hit percentage. **45 / 125 = 36.0%.** Ground balls numbered 81, fly balls 52, line drives 49 and popups 6. One trajectory remained unknown.

| Live selection | Appearances | Opp AVG | OBP | SLG | OPS |
|---|---:|---:|---:|---:|---:|
| Chavez, Atlanta 2024 regular | 46 | .249 | .304 | .427 | .732 |
| Blackburn, Mets 2025 regular | 7 | .316 | .364 | .520 | .884 |
| Blackburn, Yankees 2025 regular | 8 | .262 | .308 | .475 | .783 |
| Boyd, 2024 postseason | 3 | .175 | .298 | .250 | .548 |
| Blackburn, 2026 combined competitive | 66 | .188 | .268 | .281 | .549 |

Chavez allowed 38 singles, 11 doubles, one triple and 10 home runs for 103 total bases. His BABIP was 50/178 (.281), HR per batter faced was 10/264 (3.8%) and estimated strand rate was 80.3%. The strand estimate uses pooled hits, walks, hit batters, runs and home runs. The inherited-runner module continues to use separately qualified, observed inherited-runner pairs. Independent retained-line calculations reconciled full, recent, competition-split and eligible five-appearance rolling results across the five selections. [Live calculation evidence](opponent.json) · [Contact populations](contact.json)

Production Chromium at 1440 px and WebKit at 390 px reached every opponent and contact table column. Both passed the page-overflow assertion and displayed 45/125 and 188/189. Overview opened without a Performance or Arsenal analytical request. Opening Performance fetched the filters and Performance, and expanding the contact profile fetched one bounded Arsenal section. [Desktop opponent statistics](opponent-desktop.png) · [Mobile opponent statistics](opponent-mobile.png) · [Desktop contact profile](contact-desktop.png) · [Mobile contact profile](contact-mobile.png)

## Performance and integrity

Five bounded public Performance requests returned in 185–1,315 ms, with decoded JSON bodies of 6,091–15,138 bytes. Four contact requests returned in 907–1,762 ms, with 1,055–1,088 bytes. The Chavez Atlanta HTTP observations were 1,239 ms and 11,089 bytes for Performance and 1,762 ms and 1,082 bytes for contact. These are individual end-to-end measurements. Production product-role instrumentation for the Chavez regular-season sample counted three Performance statements and two for contact. Database EXPLAIN ANALYZE measured 35.803 and 5.102 ms for the main Performance reads and 754.825 ms for the contact aggregate. Client timing includes database transport and differs from server execution time. [SQL timing samples](sql-timings.json) · [Verification evidence](verification.json)

All 63,511 PP-02 signatures matched across 1,101 pitchers. Accepted Phase 2 pitch counts reconciled by season, competition and field, including 2,136,550 qualified pitches. The PP-06 tracking projection retained 1,321,088 rows and 1,260,857 matched the selected appearances. All 40 held batter outcomes matched. Account, follow, subscriber and immutable-publication checksums matched. Production browser regression also exercised Workload, Game Log, Performance, Arsenal composition, expanded locations, browser history and the persistent profile header on both engines. The original signed predecessor, its 40-snapshot chain, published ordinary run and 30-club recovery qualification verified. Product access to the private source schema, raw fetch table and projection writes remained denied.

Opponent AVG/OBP/SLG/OPS and BABIP have eligible inputs on 63,495 appearances. Fundamental rate inputs qualify on 63,499, WHIP on 63,511 and inherited-runner pairs on 48,799. Two real refused boxscore scopes affect ten appearances, eight of them relief. Four separate AB disagreements each leave one BF unaccounted for, and the two earlier identity or anchor conflicts remain withheld. The exception register identifies every game, pitcher and component. Both refused production witnesses remained inactive. Two live one-day controls confirmed the distinction. Pitcher 547973 retained his appearance with unavailable opponent AVG and HR/BF. Pitcher 694346 retained an independently qualified zero HR across 24 BF while opponent AVG remained unavailable. An accepted successor restored eligibility in the isolated lifecycle test. There was no production refused-to-accepted transition to observe. [Exception register](withheld-appearances.csv)

## Next Phase 3 decision

Prioritize retained barrel classification and unambiguous terminal-PA splits. The isolated 313-pitch control yielded four barrels over 43 classified batted balls and attributed 77 of 78 PAs to a terminating pitch. One automatic intentional walk had no terminal throw. Approve a separately reviewed bounded class-field projection and public attribution contract before exposing those metrics. For FIP and wOBA, first secure product-use rights to one four-season calibration table. xFIP also needs compatible pitcher fly-ball totals and league HR/FB denominators. Official xBA, xwOBA and xERA require a scoped season-level source or independently verified full PA methodology where applicable. No historical acquisition is proposed for this release. [Exact seasonal values, definitions and dependencies](REMAINING_DEPENDENCIES.md)
