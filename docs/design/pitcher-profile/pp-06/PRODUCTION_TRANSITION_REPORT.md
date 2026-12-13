# PP-06 production transition

**Final disposition.** Arsenal has shipped. See the [production closeout](PRODUCTION_CLOSEOUT.md) for deployed revisions and live verification. The following record describes the earlier transition.

The scheduled writer and its recovery operator are active. The Arsenal API and frontend releases are on hold. A full-season Arsenal request on the approved API exceeded PostgreSQL's production statement timeout. GitHub Actions declined to start the required checks for the proposed query correction.

## Release revisions

| Component | Production revision | Release evidence |
| --- | --- | --- |
| Scheduled Sync V3 writer | `aa825646130c97968c37dd92319d2961ac57ae84` | Render deployment `dep-dcf1o2fb9u1s739j3rd0`. The fifteen-minute schedule retained its existing expression. |
| Recovery operator | `ac473ad2b1305aef923fcba4efebaa8327bd87f4` | Installed transition script SHA-256 `0a6547380bb9e78ec99cb522be39ec4bfa7a223f87f12b36739246d2776529be`. |
| Render API | `f6a71f215b1d60dd4f56cb57a7424c7bbd7df647` | Deployment `dep-dcebpsl9el5s73a6kbng` continues serving PP-01 through PP-05. Reviewed Arsenal API `54ef005cea4c6e6b06562f9479089a4247335578` was held. |
| Vercel frontend | `37c55398b55121c2f90c01f1d54d27d997d72042` | Deployment `dpl_7oZAs1NF3naehSipjqg3b2YYj5gq` continues serving users. Reviewed Arsenal frontend `386716b76d1b8873f63064956b39c3213c7a0857` awaits API verification. |

## Database security and rollback

The three reviewed definitions were hash-verified and installed together with execution revoked. After checking Render's deployed revision and the signed recovery state, the transition switched writer authority and granted the projector execution on `public.populate_scheduled_arsenal(integer,jsonb)` under the existing exclusive lock. An independent database session checked the committed permissions and authority. The function has explicit grants only to the owner and the projector. PUBLIC, the product API, ordinary worker, publisher, legacy writer, anonymous, authenticated and service roles have no execution permission. Supabase's privileged administrator retains its existing administrative access. The product API has read-only projection access under row-level security and cannot read private source bodies. The SQL digests, same-transaction receipt checks, revision bindings, measurement digest and inverse transition are in the [reviewed writer procedure](SCHEDULED_WRITER_REVIEW.md).

## API release decision

Jesse Chavez's 2024 regular season contains 46 qualifying appearances and 1,044 official pitches. The original reader returned HTTP 500 under the production product role at the configured 15-second SQL limit. This was a production-backed request to the release candidate before deployment. At 107,849 projected rows the database plan examined unrelated receipt history and failed to use the complete projection key. Refreshing the table statistics did not resolve the timeout.

Review branch `codex/pp06-bound-arsenal-reads`, revision `a48a0019c3482e9e97b57c02465b33133279d021`, restricts the eligibility and projection lookups to the specific receipt and pitch revision. It changes one reader file and requires no DDL, permission, writer or frontend changes. The same Chavez request returned 1,044 pitches in two SQL statements. Five isolated filter selections and their expanded locations produced byte-equivalent response hashes across both readers. All 22 targeted PostgreSQL tests passed. A source refusal immediately withdrew Boyd's 33 projected claims, retained all 33 official pitches, and caused a stale detail request to return 409. The isolated transaction rollback restored the original selection.

All nine hosted checks on each of the four originally reviewed revisions passed. GitHub then declined all nine jobs on the proposed reader correction before any steps ran, citing account payment or the spending limit. Restoring hosted execution and obtaining passing checks on the exact replacement revision are prerequisites to backend release. The private API must pass live checks before the frontend is promoted. [Replacement reader CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49066471135)

## Independent statistical verification

The proposed reader ran with the actual read-only production product login against the installed projection. Its responses for all 12 pitchers in game 775326 reconciled to independent calculations from the retained provider responses. Four automatic calls were excluded. The 313 official thrown pitches had 313 spin-rate observations. All 42 pitcher-by-classification groups reconciled for count, usage, measured velocity and available release-position samples. The native spin-axis bins and left- and right-handed 0–0 before-pitch controls also matched.

| Metric | Numerator | Eligible denominator |
| --- | ---: | ---: |
| CSW | 106 | 313 |
| Contact | 103 | 164 swings |
| Chase | 64 | 166 outside-zone pitches |
| In-zone contact | 75 | 100 in-zone swings |
| Out-of-zone contact | 28 | 64 outside-zone swings |
| Hard hit | 15 | 43 measured balls in play |

Normalized horizontal movement, arm-side movement, gravity-inclusive vertical break and induced vertical break retain their Decision X restrictions. Ordinary competitive-season projection was verified in production-equivalent replay. Live 2027 competitive-season verification remains outstanding.

## Public route observations

The existing appearance filters, ledger, Workload and Performance endpoints returned HTTP 200. The public Arsenal route returned HTTP 404 on the existing API. The separate Team Board route returned its offseason freshness response (HTTP 503). Live Arsenal browser acceptance, public request latency and production desktop/mobile screenshots require the API and frontend releases.

## Scheduled execution, recovery and product regression

Render recorded ordinary offseason job `crn-daaer0e7bikc7388ghag-29952270` starting at 04:30:44 UTC and succeeding at 04:33:12 UTC on December 13. The database identified the new writer as the sole authority. The signed receipt chain verified from publication 5891 back to root 5849 across 39 entries for 30 clubs. Users, follows, subscribers and immutable publication hashes matched the baseline. The live PP-02 signature check matched 63,511 appearances across 1,101 pitchers, including historical club, statistical components and checkpoint revisions. Accepted Phase 2 field counts reconciled by season and competition, including 2,136,550 qualified official pitches. All 40 withheld batter outcomes matched their latest dispositions.

The approved frontend passed six Arsenal scenarios each in Chromium and WebKit during this transition, including lazy loading, history, stale identity recovery, filter interaction and mobile containment. The captures show the release implementation using retained evidence in a local browser replay. [Desktop replay](transition-verification/replay-desktop.png) · [Mobile replay](transition-verification/replay-mobile.png)

## Historical projection and physical storage

All 372 currently eligible daily receipts passed their original source, fingerprint and unique pitch checks. The retained population committed 1,321,088 rows. Repeating game 775326's date inserted zero additional rows. The whole projection occupies 259,448,832 bytes, comprising 220,864,512 bytes for the table and supporting storage and 38,584,320 bytes for indexes. Supabase reported physical disk usage increasing from 21.07 to 21.34 GB of 32 GB. The final 10.66 GB free exceeded the 6 GB floor. The 0.27 GB physical utilization change includes concurrent database activity.

The product role could read 1,260,857 projected pitches matching an eligible pitcher's game, historical club and official pitch count, across 36,551 appearances and 4,508 games. Complete daily slates also contain other pitchers. The following counts use the selected appearances. Field-specific disagreement and metric denominator checks can further restrict a filtered calculation.

| Projected measurement | Known | Applicable pitches |
| --- | ---: | ---: |
| Batter stance | 1,260,857 | 1,260,857 |
| Before-pitch count | 1,260,857 | 1,260,857 |
| Provider zone | 1,260,330 | 1,260,857 |
| Strike-zone bottom and top, each | 1,260,330 | 1,260,857 |
| Release side and height, each | 1,260,328 | 1,260,857 |
| Spin axis | 1,256,146 | 1,260,857 |
| Exit velocity on a ball in play | 219,550 | 220,363 |

On the fully populated projection, the original API again returned HTTP 500 for Chavez at its configured 15-second limit. The replacement reader rejected Blackburn's stale combined-selection locations request with HTTP 409 after additional tracking became available. The selected tracking count rose from 72 to 574 and the independently qualified official population held at 1,267 throughout. A second ordinary offseason writer run also completed successfully.

## Fully populated release-candidate performance

Eleven product-role reads of the production database returned HTTP 200 through the proposed Flask reader. Each used two SQL statements. Request times ranged from 252 to 3,907 ms and response bodies from 1,096 to 27,168 bytes. Timings include the local release harness and remote database; SQL client elapsed time includes network and result transfer. Public Render latency requires deployment. The original reader's single-outing Boyd database plan measured 881 ms with EXPLAIN ANALYZE. Its full-season Chavez statement hit the 15-second limit. On the proposed reader, EXPLAIN ANALYZE measured 2,630 ms of database execution and 11.9 ms of planning for the Chavez aggregate on the fully populated projection.

| Selection on the proposed reader | Qualified official pitches | Projected pitches | Request ms | SQL client ms | Response bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chavez, 2024 regular season | 1,044 | 732 | 3,907 | 3,326 | 20,015 |
| Blackburn, 2025 Mets | 424 | 351 | 953 | 926 | 14,551 |
| Blackburn, 2025 Yankees | 242 | 242 | 825 | 801 | 12,797 |
| Blackburn, 2026 postseason | 62 | 0 | 252 | 226 | 9,497 |
| Blackburn, 2026 combined | 1,267 | 574 | 3,502 | 3,478 | 27,168 |
| Boyd, game 775326 | 33 | 33 | 653 | 626 | 7,865 |

[Measurement records](transition-verification/measurements.json) include recent-window, pitch-type, stance, before- and after-count filters and an expanded location request. Earlier hosted results are available for the [writer](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49062731249), [recovery operator](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49062749221), [reviewed API](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49058600697) and [frontend](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49058252465).
