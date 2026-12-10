# Historical pitch evidence census

The production PP-02 population contains 63,511 competitive pitcher/game appearances for 1,101 pitchers across 8,823 games. Every selected line has an official pitch total. Those lines sum to 2,156,227 pitches. Current PP-04 qualification reaches 136,185 pitches in 4,158 appearances across 465 games. All are in 2026. This is 6.32% of official pitches and 6.55% of selected appearances. The denominators include starters and relievers and only the historical clubs and game sessions admitted by PP-02.

| Lifecycle measure | Measured count | Grain and interpretation |
|---|---:|---|
| Latest retained authoritative MLB play-by-play | 409 games | 369 current legacy raw artifacts and 40 additional selected games in digest-checked archives. Legacy history contains 473 observations, including earlier revisions. |
| Plays and pitches in those bodies | 30,996 plays and 120,243 actual pitch events | Play-event index plus game and at-bat. Official PA credit can differ from the owner of an individual pitch. |
| Normalized play rows | 89,078 | Physical rows including other game/processing states. 88,959 rows qualify for pitcher batter-sequence reads. |
| Complete qualified batter sequence | 10,254 appearances in 1,174 games | PP-04 marker, sides, ordered identified batters and 150-row limit. This is an ordered credited batter ledger. |
| Pitch rows | 136,596 physical, 136,593 current | Current rows match 4,170 selected pitcher/game scopes. Three superseded rows remain in history. 358 current rows have a correction flag. |
| Complete pitch sequences | 4,158 appearances | Exact official count, matched side, pitcher, date, game type and current marker fingerprint; maximum 300. |
| Incomplete or contradictory stored pitch sets | 12 appearances | Six games. PP-04 withholds the pitch sequence; there is no qualified partial public sequence. |
| Neither qualified sequence available | 53,257 appearances | The other 6,096 with batters but no qualified pitch detail still have useful batter evidence. |
| Qualified entry inning and entry score margin | 7,580 each | 48,128 eligible regular-season relief appearances. An unambiguous single entry and a supported score transition are required. |
| Entry outs and base-state field | 1,396 and 2,007 | Present on applicable current final appearance versions. A present base-state field alone does not resolve runner responsibility. |
| Recorded leverage index | 0 | 63,595 physical game-log rows checked. The other named leverage columns belong to fatigue summaries, which cannot supply official entry LI. |
| Native Statcast | 255 rows, one represented day | 2026-10-28, game 849799. All 255 match an official pitch identity after proper stint attribution. A separate 2,824-row 2017 control lies outside the selected era. |

The exact strata and detailed masks are machine readable. The compressed appearance file contains one row per MLB pitcher, game, baseball date, competition and historical club. Group by those keys to reproduce counts without opening raw payloads. Pitcher counts across rounds overlap. R is regular season, F wild card, D division series, L league championship and W World Series. [Season and round census](season-coverage.csv) · [Appearance census, gzipped CSV](appearance-coverage.csv.gz)

## How the census was established

Bounded read-only production queries rechecked PP-02's selected identities and Phase 1 pitching-line and receipt inputs, then grouped current pitch events, play rows, final appearance versions and game processing markers. Current pitch marker digests were computed in official at-bat and play-event order. Selected sides were checked against recorded opponents and home/away identities. Archived local PostgreSQL rows supplied field-by-field counts and zeros. Their nonnull totals matched the fresh production group counts for every measured pitch column. The raw inventory combines latest complete, authoritative legacy observations and digest-checked matching local archives. A normalized row can still have an intact qualification receipt when its original full body was absent from the inspected source catalogs.

The production candidate catalog, retained installation catalogs, legacy feed artifacts and retained historical delivery packets were inspected for alternative sources. Two complete feed bodies were outside the selected game population. The 188 normalized legacy live-feed summaries cannot reconstruct play events. The active acquisition catalog had neither a retained Savant scope nor a full playByPlay scope. The usable complete bodies were found in the legacy/artifact and archive families. Recheck by scope and digest immediately before any eventual request. Catalog absence is scoped to these inspected sources.

## Field qualification and gaps

The CSV separates native MLB/Statcast observations from current canonical measurements and membership in complete sequences. A numeric zero or false is counted explicitly. Blank cells mean that stage was inapplicable or unestablished. For native Savant fields, 255 is the *inspection population*, not the denominator of a batted-ball rate. The complementary contact table reports per-field eligibility among official hits with a tracking object and among fair in-play events. One pitch can have a tracked foul, and some fair contacts lack measurements. [Field coverage](PITCH_TRACKING_FIELD_COVERAGE.csv) · [Raw PA, contact and fair-ball coverage](raw-context-and-contact.csv)

| Gap | Population and disposition |
|---|---|
| A, D, F | Six retained official games have 11 pre-substitution pitches attributed to the PA's finishing pitcher. The two affected appearance sets in each game fail the official total. One unrelated classification disagreement is separately preserved. |
| G for official event detail | 8,358 games have neither qualified pitch sets nor a replayable PBP body in the inspected catalogs; 59,341 appearances, 2,019,634 official pitches. Of these games 710 have normalized play rows, including one unsuccessful processing marker. Existing PA facts remain usable on their own terms. |
| H | Missing measurements on a reconciled pitch can be genuine. Acquisition of another copy of an identical body cannot create a measurement. Measure availability independently for speed, spin, location, zone and contact. |
| B, C, I | Native Savant fields are present in the retained 255-row capture. Delivery depends on source-specific processing, identities, measurement definitions and public methodology. Raw PA handedness, score and runner movements also require appropriate event attribution. |
| E | The recovered 408 pitches already have a PP-04 consumer once the six corrected game fingerprints qualify. No new tab, data store or public calculation is needed. |

Game 824807 remains a distinct failed processing scope. The existence of PA rows cannot certify that game. Suspensions, resumption-session exclusions, All-Star events, zero-work placeholders, unresolved identities and the two Phase 1 statistical conflicts keep their existing treatment. No receipt uses current roster membership as a historical pitching side.

### Authority and reproducibility

The workbook inventory IDs in the matrix were checked against the December 9 tracker. Empty IDs indicate no exact field mapping was asserted. Assessment and architecture references include the Founder Field Guide, current canonical source/evidence standards, the profile capability matrix and gap register, PP-02 through PP-05 contracts, NP-01, the V3 field/component registers, Decision X and the Phase 1 final production closeout. Physical fields and unit restrictions follow native provider documentation and the retained-pair tests. [Phase 1 closeout](../production/PHASE_1_FINAL_PRODUCTION_CLOSEOUT.md) · [Earlier pitch readiness assessment](../HISTORICAL_PITCH_TRACKING_READINESS.md) · [Per-game retained source hashes](retained-play-sources.csv)

MLB captures have 20,874 fair in-play events, with launch speed on 20,813. No leverage-named input was found in the 409 complete raw PBP bodies. The retained Savant win-expectancy fields do not meet the recorded LI contract. The governed deployment bands remain low at or below 0.85, middle strictly between 0.85 and 1.5, high at or above 1.5. No distribution can be populated from the current empty recorded-LI sample. Inherited-runner evidence remains independent of pitch-location or entry coverage: Phase 1 qualified 48,807 of 48,809 eligible relief pairs.

The checked-in SQL supplies the scoped production grouping inputs used for field and marker readback. Use the appearance census to restrict these intermediate groups to the selected competitive population. Raw provider bodies were compared locally. [Read-only diagnostic SQL](census-readback.sql)
