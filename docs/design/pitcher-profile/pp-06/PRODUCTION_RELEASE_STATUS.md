# PP-06 production release decision

**Final disposition.** Arsenal has shipped. See the [production closeout](PRODUCTION_CLOSEOUT.md) for deployed revisions and live verification. The following record describes the earlier transition.

For the active production transition, see the [writer, projection and API release report](PRODUCTION_TRANSITION_REPORT.md).

## Earlier release decision

Production release was on hold at the time of this review. The historical source-refusal correction passed isolated verification. The ordinary scheduled writer can qualify competitive dates whose receipts the reviewed Arsenal operator cannot consume. Production DDL, population, API deployment and frontend deployment are pending.

## Release revisions

| Component | Release candidate | Production baseline |
| --- | --- | --- |
| Private API | 54ef005cea4c6e6b06562f9479089a4247335578 | f6a71f215b1d60dd4f56cb57a7424c7bbd7df647 |
| Application | 386716b76d1b8873f63064956b39c3213c7a0857 | 37c55398b55121c2f90c01f1d54d27d997d72042 |
| Scheduled writer | Existing production revision | fe668c66a91c0fe292c9dec91a71f020a04dbd89 |

## Source invalidation and rollback

The exact additional DDL is in [arsenal_source_eligibility.sql](https://github.com/NickolisK24/baseballos-sync-v3-execution/blob/54ef005cea4c6e6b06562f9479089a4247335578/backend/sql/review/arsenal_source_eligibility.sql). Install it transactionally after the reviewed tracking relation. A security-barrier view checks the daily receipt and each official schedule, boxscore and play-by-play source against current fetch identity, digest, disposition and refusal metadata. Row-level security checks the view on reads. The API role receives SELECT on the eligible receipt identifiers. Source payloads and registry tables remain private. The population utility also checks eligibility. Both reads use committed database snapshots.

To withdraw a future installation, drain Arsenal reads, restore the prior frontend and API, then stop population. In one transaction, revoke product SELECT on public.arsenal_pitch_tracking, drop policy product_tracking_read on that table and drop view public.arsenal_eligible_reviews. Retain the tracking rows for inspection. Verify revocation using the actual product login before restoring traffic. No rollback was necessary in this release attempt.

## Isolated verification

Matthew Boyd, game 775326, Savant source 45568: committing refusal reduced his projected tracking population from 33 to zero. All 33 qualified official pitches remained. His selection identity changed and a location request using the old identity returned HTTP 409. A separate connection saw the preceding committed result while the refusal was open. Rolling back a trial refusal preserved the original selection. Repeated historical population inserted zero additional rows. The acquisition lifecycle regression exercised the actual queue and receipt handler, a refused replacement and a qualified successor. Refusal of unrelated source 128 preserved Boyd’s selection identity and both counts. A direct isolated product-role read exposed 313 tracking rows before refusing source 45568 and zero afterward. The role lacked raw-schema access and projection INSERT permission. Four focused PostgreSQL tests, 1,337 frontend unit tests, 34 Chromium cases, 15 WebKit cases and the production build passed locally.

The corrected historical reader also reproduced 42 pitcher/type groups across 12 pitchers and excluded four automatic calls. The independent source comparison matched CSW at 106/313, swing at 164/313, whiff at 61/164, and contact at 103/164. All 313 qualified pitches had a measured spin rate in this game.

## Scheduled-writer compatibility

| Replayed game | Competition | Appearances | Qualified official pitches | Receipt usable by Arsenal |
| --- | --- | ---: | ---: | --- |
| 823440 | Regular season | 8 | 258 | No |
| 775326 | Postseason | 12 | 313 | No |

Both replays used retained evidence and the deployed writer revision in isolated PostgreSQL. The ordinary writer emits pitch_agreement_source and pitch_agreement_schedule. It checks game evidence while qualifying the date, but its completed receipt omits the per-game fingerprint map consumed by both project_arsenal_tracking.py and pitcher_arsenal.sql. The historical contract also expects a schedule pin per game. Renaming a JSON field cannot establish which official pitch revisions were verified when the ordinary receipt was issued.

Recommended next decision: authorize an isolated compatibility adapter for ordinary receipts. Require reproduction of the complete date from its pinned source revisions and independent comparison to the official game fingerprints. The writer already computes SHA-256 over the ordered list of normalized event fingerprints in play_by_play_foundation._pitch_fingerprint. Reuse that function on the source version referenced by the receipt. Reject changes to any game in the slate, including a different game from the selected pitcher's game. Demonstrate refusal, correction, idempotency and concurrent visibility for both receipt formats. Keep the writer pinned. Return a specific dependency for review if durable new bindings or writer changes prove necessary.

## Read-only production preflight

The proposed historical eligibility check admitted 372 latest positive dates with 1,321,088 matched thrown pitches across their complete slates. This is the input population for potential projection. The production projection has not been installed. The estimate of approximately 0.45 GB for table and indexes extrapolates from 106,496 bytes for 313 pitches in isolation. The physical disk dashboard showed 21.07 GB used of 32 GB, leaving 10.93 GB against a 6 GB minimum. Refresh physical measurements and budget WAL and temporary working space immediately before execution.

The live authority named the approved exclusive writer. The original signed recovery receipt validated, including the 39-snapshot chain from published edition 5891 to root 5849 and the 30-club recovery qualification. Account, follow, subscriber and immutable-publication checksums matched the established integrity snapshot. A separate read-only comparison matched all 63,511 Phase 1 appearance signatures for 1,101 pitchers, including club, statistical inputs and checkpoint revisions. Post-release public statistical reconciliation, latency, screenshots and actual storage growth remain pending deployment. The four normalized movement restrictions remain in force.

## Hosted verification

All nine required jobs passed on each exact candidate, including the four PostgreSQL shards, collection accounting, migrations, browser quality, frontend tests and dependency audit. [Private backend run 49058600697](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49058600697) · [Application run 49058252465](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49058252465)

## Ordinary scheduled population gate

A second isolated PostgreSQL rehearsal installed both reviewed DDL files **before** either game ran. It exercised the deployed scheduled writer at `fe668c66a91c0fe292c9dec91a71f020a04dbd89`, using the ordinary worker and projector roles and retained provider fixtures. Game 823440 produced a successful 258-pitch receipt across eight appearances. Game 775326 produced a successful 313-pitch receipt across twelve appearances. Each repeated projection returned the original checkpoint. An owner read counted zero rows in the Arsenal projection after each game. The two receipts were also ineligible under the historical review format.

There is no automatic population caller in the pinned writer or the approved Arsenal release. The only reviewed INSERT is inside the operator-invoked `project_date` helper. The eligibility view and row policy govern visibility. In the production-equivalent role rehearsal, the worker, projector and product API each lacked INSERT on the projection. Changing receipt decoding alone cannot deliver newly qualified rows. An isolated replay invoked manually as owner would bypass the operational question.

Fingerprint reconstruction also depends on the historical local pitcher ID mapping. In the pinned writer, `_normalize_pitch_events` includes the application pitcher ID in each pitch; `_pitch_event_fingerprint` hashes that field. The provider play-by-play pins official MLB identities. The ordinary receipt does not include the mapping used or the resulting per-game fingerprint. Substituting current application IDs would need independent receipt-bound identity evidence.

**Decision requested.** Authorize isolated design and rehearsal of a writer change that records the per-game fingerprints already verified at projection time and invokes a receipt-bound population operation. Review the exact execution permission separately, restricted to the eligible completed receipt and its pitches. Keep the API read-only. This proposal requires a separate writer transition or an alternative approved automatic operator. Admission, multi-game correction, end-to-end successor population and release verification remain pending. The rehearsal required no provider requests or production changes and produced no new deployable revision.

## Subsequent isolated writer review

The proposed writer now populates a new receipt through ordinary competitive synchronization. The two single-game controls and a 17-game regular-season replay qualified all 5,602 represented throws across 161 appearances. Production remains at the earlier baseline pending approval of the exact writer and recovery pair. [Scheduled writer verification](SCHEDULED_WRITER_REVIEW.md) · [Updated release plan](PRODUCTION_RELEASE_PLAN.md)
