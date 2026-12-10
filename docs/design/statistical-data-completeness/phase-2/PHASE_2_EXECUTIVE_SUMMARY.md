# Phase 2 founder review

**Twelve appearances can gain complete pitch detail through a six-game retained-evidence correction.** The historical opportunity beyond those games is much larger, but it depends on additional official game evidence. The isolated repair and a two-request pilot are separate decisions.

| Measure | Current production | Isolated rehearsal |
|---|---:|---:|
| Qualified competitive appearances | 63,511 | 63,511 |
| Official pitches | 2,156,227 | 2,156,227 |
| Complete pitch sequences | 4,158 | 4,170 |
| Qualified pitches | 136,185 | 136,593 |
| Qualified release-speed values | 136,156 | 136,564 |
| Qualified pitch sets with known launch speed, counted by pitch | 23,589 | 23,653 |
| Qualified batter sequences | 10,254 | 10,254 |
| Regular-relief entries with inning and score margin | 7,580 | 7,580 |

The census covers 8,823 games and 1,101 pitchers from 2023–2026. Pre-2026 selections have qualified appearance lines and no currently qualified pitch detail. The latest retained official play-by-play, augmented by digest-verified archives, contains 120,243 pitch events on 409 games. Another 56 games already have normalized pitch detail without a full replayable body in the inspected catalogs. The only in-era retained Savant daily capture covers 255 pitches. Its 49 eligible measured batted balls illustrate why neither pitch count nor Statcast row count can be used as a hard-hit denominator.

In six games the finishing pitcher of a split plate appearance had been credited with pitches thrown before an explicit substitution. Correcting the owners of 11 pitches made two sequences per game reconcile. The existing Game Log then served all 408 pitches. A second application made zero changes; workload, performance, batting sequence and official pitching lines were preserved for all 56 selected appearances in those games. The repair adds no new PA or leverage observations. Across the broader replay, 148 games have at least one disagreement between a retained source and the stored revision. These have a separate field-by-game register; indiscriminately replaying the latest available body would overwrite legitimate correction history.

**Acquisition decision.** The 8,358 games lacking pitch evidence cover 59,341 appearances and 2,019,634 recorded pitches. The inventory contains 8,358 official play-by-play scopes, 6,885 conditional full-game boxscores and 803 conditional daily Statcast scopes. For 1,473 of those games the box can be reused. The Savant tranche has stricter full-day prerequisites. The core inventory models approximately 7.86 GB decoded and 2.02 GB gzip; modeled new normalized storage is about 2.1 GB plus retained sources and revisions. Hosting headroom and marginal cost for the full campaign are unverified. No provider requests, purchases, deployment or production mutations were made.

**Movement decision.** All 255 pitches on the comparison date matched across providers. Arm-side values in the retained CSV agree numerically with signed displacement in feet despite documentation describing inches. Plate positions differ across providers. Keep Decision X restrictions. Pitch mix, speed by type, official pitch calls and individual location markers benefit immediately from reconciled appearances. Spin, release, discipline and contact analyses require their own field and population qualifications. Normalized movement and new advanced metrics remain withheld.

**Recommended order.** Review the exact six-game correction and authorize preparation of its production-equivalent permission rehearsal. Current projector privileges and source binding cannot apply these legacy-source owner edits. After that decision, consider just game 775326 on October 12, 2024 for a two-request pilot. Its existing box and one-game final slate make the PBP and Savant responses independently testable. Defer the larger campaign until actual headroom, WAL, egress, hosted throughput and per-field gain are known.

### Revisions and checks

| Authority | Verified revision or result |
|---|---|
| Production API | `f256a810f68eed267bae723714ecbb28653648db` · Render `dep-dcdhfdqfngtc73erniqg` |
| Production frontend | `37c55398b55121c2f90c01f1d54d27d997d72042` · Vercel `dpl_7oZAs1NF3naehSipjqg3b2YYj5gq` |
| Scheduled writer | `300e846642b5644a133bfd904ce3caf7d74247fc` · Render `dep-dcbkdiuk1f9s738nib5g` |
| Private review implementation | `codex/phase2-pitch-evidence` · `7971ca9a3a275251b47627573fc24b3d2c19a052` |
| Local verification | 115 distinct backend tests passed, including the controlled-correction PostgreSQL rehearsal and 10 new focused tests. 1,337 frontend regressions passed. |
| Production integrity | Current PP-02 selection inputs matched the Phase 1 census. Published snapshot 5878 traced to signed recovery root 5849; recovery proof valid. Account and immutable-publication checksums matched. |

### Review artifacts

[Measured census](HISTORICAL_PITCH_TRACKING_CENSUS.md) · [Field coverage](PITCH_TRACKING_FIELD_COVERAGE.csv) · [Isolated repair and calculations](PITCH_TRACKING_REMEDIATION_REPORT.md) · [Acquisition and cost plan](PITCH_TRACKING_ACQUISITION_PLAN.md) · [Exact core requests](PITCH_TRACKING_REQUESTS.csv) · [Movement validation](PITCH_MOVEMENT_VERIFICATION.md) · [Scheduled writer continuity](SYNC_V3_PITCH_CONTINUITY_ASSESSMENT.md) · [Guarded production plan](PHASE_2_PRODUCTION_PLAN.md)
