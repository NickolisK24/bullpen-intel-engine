# PP-06 scheduled writer compatibility review

## Release candidates

| Component | Reviewed revision | Scope |
| --- | --- | --- |
| Scheduled writer | `aa825646130c97968c37dd92319d2961ac57ae84` | `codex/pp06-automatic-writer`, based on deployed writer `fe668c66a91c0fe292c9dec91a71f020a04dbd89` |
| Recovery package | `ac473ad2b1305aef923fcba4efebaa8327bd87f4` | `codex/pp06-arsenal-recovery`, based on the installed offseason package `7263c6224bb7aa2d1c3fbedbfe438bdd4e878b23` |
| Recovery transition script | SHA-256 `0a6547380bb9e78ec99cb522be39ec4bfa7a223f87f12b36739246d2776529be` | Recovery package file `backend/scripts/dec7_writer_release.py`. Adds the exact writer pair and atomic permission transition. |
| Product API | `54ef005cea4c6e6b06562f9479089a4247335578` | Previously reviewed product reader |
| Frontend implementation | `386716b76d1b8873f63064956b39c3213c7a0857` | Previously reviewed Arsenal interface |

## What runs automatically

The ordinary dated projector uses its existing worker connection to read the generation-bound source bytes. The projector validates the normalized pitches against the official pitching sides. At that point it records the verified game fingerprint, the local pitcher IDs used for those pitches, and the original source IDs and digests. It adds these fields to the successful daily receipt alongside the original generation, complete-date measurement review, exceptions, predecessor and revisions.

The same invocation prepares the Arsenal rows with the reviewed retained-date calculation. It stores a SHA-256 digest of the ordered measurement batch on the receipt and calls the bounded population function within the target transaction. Receipt and rows commit together. Classified pitches, tracking exceptions and missing values use the existing definitions. A refused or superseded input changes read-time eligibility immediately. A successful newly qualified receipt creates a fresh revision; earlier observations remain available for audit. The same generation with a verified population reuses its previous checkpoint. Previously recorded receipts retain their original evidence.

## Exact proposed database behavior

Install the reviewed tracking table and eligibility view followed by the proposed routine in the writer revision. These are explicit operator SQL files. No automatic application migration is introduced.

| Reviewed SQL | SHA-256 |
| --- | --- |
| [arsenal_tracking.sql](https://github.com/NickolisK24/baseballos-sync-v3-execution/blob/aa825646130c97968c37dd92319d2961ac57ae84/backend/sql/review/arsenal_tracking.sql) | `5b61b19f8a3f3301e1698d3d344d2d9db3e126f784a496e7d6bb3b01452564bc` |
| [arsenal_source_eligibility.sql](https://github.com/NickolisK24/baseballos-sync-v3-execution/blob/aa825646130c97968c37dd92319d2961ac57ae84/backend/sql/review/arsenal_source_eligibility.sql) | `d1ce30e3eb4cdb25d834777ae949a6640459a2508905ec5084c1a7f23cf0f456` |
| [arsenal_scheduled_population.sql](https://github.com/NickolisK24/baseballos-sync-v3-execution/blob/aa825646130c97968c37dd92319d2961ac57ae84/backend/sql/review/arsenal_scheduled_population.sql) | `c03429ef61a434eb92e3394f2cd247eaaffb586771e2391d6396157bfdb09770` |

The proposed grant is `EXECUTE ON FUNCTION public.populate_scheduled_arsenal(integer,jsonb) TO baseballos_v3_projector`. The definer routine fixes its search path to pg_catalog and qualifies all application relations. It requires an eligible scheduled receipt created in the caller's current transaction, the bound digest and row count, and distinct current event keys that agree with the receipt's revisions, fingerprints, dates, local pitcher IDs and source sequences. Any mismatch aborts the statement. The database constraints reject duplicate events. The routine returns an inserted row count. Its installation clears inherited function grants. The writer's existing privilege check allows this exact routine only for the production projector.

The isolated worker, projector and product API had no direct projection INSERT permission. The API could not execute the routine. Separate negative controls rejected a previously committed receipt, an altered measurement batch, missing schedule evidence, wrong boxscore and play-by-play digests, a different canonical fingerprint and missing original pitcher bindings.

## Competitive-season replays

| Retained source scope | Verified appearances | Official throws | Automatically projected rows |
| --- | ---: | ---: | ---: |
| 823440, regular season | 8 | 258 | 258 |
| 775326, postseason | 12 | 313 | 313 |
| April 13, 2024, full regular-season slate, 17 games | 141 | 5,031 | 5,031 |

Each socket-only PostgreSQL rehearsal installed the three SQL files before the ordinary worker and projector ran. Each used retained official schedules, boxscores, play-by-play and daily Savant observations. Fixture responses covered unrelated discovery endpoints. There were zero provider requests. Repeating the ordinary projector returned the same checkpoint. A separate calculation using the original retained play bytes, pinned local identities and the existing normalization and fingerprint functions reproduced all 19 game fingerprints.

A separate test exercised the scheduled `run-current-primary` dispatcher with an unchanged competitive generation. Initially the daily capture was refused and the eligible official slate produced zero tracking rows. A qualified capture then arrived through the worker evidence path. The dispatcher detected it before resuming Board work, ran the ordinary dated projector and exposed 5,031 distinct tracking events. The next invocation resumed Board work without repeating pitch projection. The historical clock, league-generation selection and unrelated Board child were fixtures; the dispatcher, freshness checks, database roles, receipt and projection ran against PostgreSQL. This verifies automatic dispatch under retained competitive conditions. The first live competitive slate remains a production observation to collect.

The complete slate retained the two release-speed exceptions in games 746490 (82.2/82.3 mph) and 747054 (93.9/93.8 mph). Both provider values and their dispositions survived the projection.

The previously reviewed independent API verifier reproduced 42 pitcher/type groups across all 12 pitchers in game 775326. It excluded four automatic calls and matched all 313 spin observations. CSW was 106/313, contact 103/164, chase 64/166, in-zone contact 75/100, outside-zone contact 28/64 and hard hit 15/43. The source comparison also exercised release coordinates, axis bins, before-count and handedness filters.

## Corrections and recovery

- A refused replacement play-by-play for game 747215 withdrew tracking for an independently selected pitcher in game 744953 on the same slate. His public response moved from 102 projected/102 qualified official pitches to 0/102. The previous detail identity returned HTTP 409. Receiving a successor alone exposed zero tracking. Ordinary projection of the requalified slate restored 102/102 with a new identity and exposed exactly 5,031 current rows.
- An official contradiction in game 823440 preserved the original batter record, withheld the unsupported outcome and changed a 97-pitch public selection from 97/97 to 0/97. Its stale detail returned 409. A qualified successor restored 97/97. Repeating the refusal reused the hold and repeating the successor reused the checkpoint.
- A rolled-back peer refusal restored the full original selection. Removing the projector's execution permission before a fresh 17-game run caused the entire target transaction to roll back. Restoring the one scoped permission let the ordinary path retry without reacquiring sources. The retained observation count stayed constant; the resulting 5,031 rows contained 5,031 distinct event IDs.
- The recovery operator rejected a contended writer lock and an unsupported revision pair. The exact approved predecessor receipt was validated through the complete, unmocked transition from the proposed writer to original-revision rollback in an isolated migrated database. Execution permission was revoked. A separate signed-fixture test restored its published selector and public behavior through the ordinary legacy fallback with the projection installed. The legacy role received no projection SELECT, INSERT, UPDATE or DELETE. These were isolation tests. Production recovery was not invoked.

## Measurements and release boundary

On the local 17-game replay, the successful initial projection took 8.92 seconds and the idempotent repeat took 2.69 seconds. After the qualified successor, PostgreSQL reported 2,031,616 bytes for the projection table and indexes containing both 5,031-row revisions. The complete verification run, including failure, retry, refusal and successor probes, used 35.14 seconds of parent-process CPU and a peak parent RSS of 350,965,760 bytes. These measurements exclude PostgreSQL server and child-process RSS and do not establish production latency, WAL, physical disk growth or billing.

The existing four normalized movement restrictions remain in force. Live competitive-season operation, actual production storage growth and live Arsenal verification belong to the separately approved release. The isolated candidate requires no additional acquisition, service, schedule change or infrastructure purchase. [Production release and rollback procedure](PRODUCTION_RELEASE_PLAN.md)

## Hosted verification

All nine required jobs passed on each exact candidate, including all four PostgreSQL shards, collection accounting, migrations, browser quality, frontend tests and dependency audit. The recovery branch registers 14 previously unassigned test files and pins its existing audited source revisions. The signed-recovery and evidence replays above ran separately against local PostgreSQL. [Scheduled writer CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49062731249) · [Recovery operator CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49062749221)
