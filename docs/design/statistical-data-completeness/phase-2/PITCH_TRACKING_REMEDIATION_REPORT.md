# Retained evidence rehearsal

The isolated PostgreSQL repair corrected the owner of 11 existing pitches. PP-04 then returned 408 additional pitches across 12 appearances. No pitcher, game, play or pitch identity was added. The production ledger and its denominators were used without changing appearance qualification.

| Game | Competition | Pitches reassigned | Additional PP-04 pitches |
|---:|---|---:|---:|
| 824546 | Regular | 1 | 105 |
| 823169 | Regular | 3 | 89 |
| 849826 | Division series | 1 | 82 |
| 849799 | World Series | 1 | 96 |
| 823573 | Regular | 4 | 24 |
| 825034 | Regular | 1 | 12 |
| **Total** | | **11** | **408** |

### Why two appearances fail together

An official PA matchup identifies its finishing pitcher. Pitches preceding an explicit mid-PA substitution can belong to the prior pitcher. The stored ownership in these six games credited those pitches to the finishing arm. That made one appearance's stored count too high and the other's too low. PP-04 correctly withheld both sequences. Replaying the retained source with the existing normalizer identifies the prior pitcher from the immediately preceding PA in the same half-inning. The official substitution identifies the replacement. Both historical pitching sides and all pitch totals independently agree with the retained final box and selected appearances. A PA boundary, pitching substitution or automatic call does not count as a thrown pitch. A disjoint pitching stint still gets its own sequence boundary.

### Repair and verification

The private review branch is `codex/phase2-pitch-evidence`, commit `7971ca9a3a275251b47627573fc24b3d2c19a052`. The isolated review code is outside the running application. Its six-game manifest pins official body digests, original and resulting game fingerprints, counts by appearance, native event keys, predecessor/replacement event fingerprints and the one intentionally retained classification. The verifier reads digest-named bodies and a localhost PostgreSQL fixture in a repeatable-read, read-only transaction. It can verify either reviewed state.

An isolated PostgreSQL clone held the full 63,511-appearance selector fixture. The game-level pitches, PA rows and processing preimages were restored locally from retained evidence. The six production marker signatures and the relevant pitcher mappings matched the restored preimages. The existing reconciler updated exactly 11 rows and the six game fingerprints without inserting or superseding any pitch keys. A repeat changed zero rows or game fingerprints. PP-04 appearance, batter and pitch responses were checked on both sides of the repair for every selected pitcher in each game. Composition summed to returned pitches. PP-02 selection identities, pitching lines, batter rows and entry inning remained stable. PP-03 workload and PP-05 performance responses were compared as complete response digests on the same selections. [Isolated game receipts](isolated-consumer-results.csv)

| Measure | Production baseline | Isolated after |
|---|---:|---:|
| Appearances with qualified pitches | 4,158 | 4,170 |
| Pitches in qualified sets | 136,185 | 136,593 |
| Known starting speed | 136,156 | 136,564 |
| Known spin rate | 136,102 | 136,510 |
| Horizontal plate coordinate | 136,156 | 136,564 |
| Upper zone boundary | 136,185 | 136,593 |
| Known launch speed | 23,589 | 23,653 |
| Known launch angle | 23,605 | 23,669 |
| Batter sequences / eligible regular-relief entry samples | 10,254 / 7,580 | 10,254 / 7,580 |

### Source disagreements retained

In the 409 available PBP bodies, re-normalization matched 120,242 of 120,243 pitch keys. Game 824310 has one source-only and one canonical-only key. Across 148 games at least one key or field differs. Pitch type codes differ on 545 compared keys, with the corresponding label often differing on the same pitch. These counts overlap by field. For example, 849826 has a classification disagreement on a different pitch from its verified ownership correction. The review preserved that classification and its digest. The MLB PBP endpoint has no monotonic provider revision. A newer fetch timestamp alone cannot establish correction precedence. Existing comparable, same-authority observation sequences govern supersession. No broad overwrite of the 148 games is supported by this comparison. [Differences by game and field](source-version-differences.csv)

### Derived capabilities

* PP-04 composition uses qualified thrown pitches grouped by provider classification. Usage uses the full appearance pitch count. Average release speed uses finite, positive measured speeds in that group, with its own sample. A missing type remains unknown. V3 outing samples require complete counts and classifications. Pooled windows sum measurements before dividing.
* Minimum, maximum and velocity distributions can use the same finite positive sample if a consumer specifies its scope. Native spin and extension summaries have separate finite-value denominators. Legacy origin coordinates and native break values cannot become public release or movement metrics by aggregation.
* V3 Savant discipline counts exclude automatic calls and track known numerator, eligible denominator and unclassified observations separately. Zone codes 1–9 are inside, 11–14 outside. Chase divides swings outside by eligible outside pitches. Whiff divides missed swings by eligible swings. Strike divides recorded S or X by classified B/S/X pitches. Put-away divides credited strikeouts by eligible two-strike pitches. Unknown events remain unknown. Empty denominator yields no rate.
* On the 255 matched pitches the retained discipline reader gave 37/113 chase, 142/255 in-zone, 29/128 whiff, 180/255 strike and 16/86 put-away with zero unclassified in those five calculations. Savant hard-hit evidence was 18/49 batted balls with a qualifying exit speed, using at least 95 mph and provider type X. These are one-game descriptive checks. Expected outcomes and public advanced statistics are outside this repair.
* Swing, contact, called-strike, CSW and zone-conditioned contact each require the appropriate eligible population and an approved mapping of provider calls. Contact uses swings with known outcomes; zone contact additionally requires classified locations. CSW uses called plus swinging strikes over eligible pitches. A raw description count, a known spin rate or a complete appearance season cannot certify any of those denominators. No new definitions, sample thresholds or public rate contracts were introduced.
* Entry leverage still lacks an authoritative qualifying LI observation. Win expectancy, score margin, inning and internal deployment/fatigue scores do not supply LI. Existing deployment distributions and role intelligence retain their own samples and abstentions. Inherited-runner authority remains with Phase 1.

### Regression results

104 existing backend tests passed, including the V3 PostgreSQL rehearsals, PBP foundation, selector, entry evidence, discipline, Savant and pitcher performance. All 10 new focused owner-replay tests passed. Frontend regressions passed 1,337/1,337. The scoped replay rejects wrong side, missing prior PA, unknown counts, unmatched zero lines, duplicate event identity, nonfinal state, superseded facts, tampered fields and wrong fingerprints. Existing suites cover automatic and non-pitch events, missing measurements, source corrections, partial sequences and bounded consumers. No UI or live API contract changed. No competitive-season live run, new provider capture or production repair was performed.

The separately run controlled V3 pitch-correction PostgreSQL regression also passed, bringing the unique backend total to 115. The movement comparison and contact calculations used retained provider measurements only. Among 20,874 raw fair-contact events, launch speed was explicit on 20,813. Keep unavailable exit velocity distinct from a measured soft contact.

All 56 previously issued PP-04 detail identities across the six games returned HTTP 409 after the isolated correction. Fresh detail identities succeeded while the PP-02 appearance selections stayed stable. This tests actual stale-detail behavior as well as comparing fingerprints.
