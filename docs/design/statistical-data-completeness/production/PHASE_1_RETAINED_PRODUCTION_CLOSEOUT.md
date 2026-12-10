# Phase 1 retained-evidence production closeout

**The production repair reproduced the isolated result.** It filled 167,120 missing field values on 38,115 existing lines, restored independently supported evidence to 212 completed-game checkpoints and reconciled 1,583 additional confirmed regular games. The second execution selected zero changes. The same 63,511 competitive pitcher/game identities qualified before and after. No provider request, production code release or schema migration was part of this execution.

## What the live readers can now establish

| Field or component | Applicable appearances | Before | After |
|---|---:|---:|---:|
| Recorded outs, hits, walks and pitch counts, each | 63,511 | 63,511 | 63,511 |
| Batters faced | 63,511 | 26,877 | 63,509 |
| Hit batters and wild pitches, each | 63,511 | 25,394 | 63,509 |
| Public earned-run line values | 63,511 | 25,584 | 34,619 |
| Public home-run line values | 63,511 | 13,099 | 25,316 |
| Public strikeout line values | 63,511 | 47,715 | 51,634 |
| WHIP components | 63,511 | 63,511 | 63,511 |
| ERA, HR/9, K/9, BB/9, K%, BB% and K−BB%, each | 62,691 regular | 0 | 15,603 |
| Inherited runners and inherited runners scored, both qualified | 48,128 regular relief | 0 | 12,013 |

Null fills by field were 36,632 BF, 38,115 HBP, 38,115 WP, 27,129 inherited runners and 27,129 inherited runners scored. A stored inherited pair also needs qualified relief evidence for PP-05. Known public ER includes 9,035 explicit zeros. The matched sample for each of the seven rates comprises 102 regular outings in 2023, 1,044 in 2024, 2,640 in 2025 and 11,817 in 2026. The other 47,088 regular outings lack these qualified component sets. All 820 postseason outings retain the existing regular-game receipt limitation. The field CSV reports component completeness for rate rows and known counts for statistical fields. Its zero column for rates counts defined individual-outing zeros; a zero denominator still yields no numerical rate. [Season and competition breakdown](PRODUCTION_FIELD_COVERAGE.csv)

For 236 of the 2,348 recorded regular pitcher-seasons, all seven pooled rates now have complete inputs and a defined denominator, up from zero. Of those 236, the public season filter labels 234 complete through the recorded target, 2 partial and 0 unverified. Across the full 2,348, the underlying receipt-matching query returned 2,265 complete through target; after applying the frontend’s additional adverse-coverage flags, the labels were 2,263 complete, 56 partial and 29 unverified. These labels describe the recorded target rather than verified season end. WHIP is defined in 2,347 recorded scopes. Among 1,890 regular scopes with relief work, 256 have complete inherited counts and 108 have a positive inherited-runner denominator. [Numerical verification](PRODUCTION_VERIFICATION.json)

Two outings have conflicting stored/source pitch counts. The related nulls remain withheld. The previously observed one save, eight holds and three blown-save disagreements remain untouched. Runs and official decisions still follow the ledger's existing explicit-evidence rules for zeros. Separate IBB lacks a public persisted counting contract.

## Independent live statistical checks

| Production selection | Supported observations | HTTP response |
|---|---|---|
| Pitcher 166, MLBAM 683769, club 114, 2026 regular relief, Aug 1–Sep 25 | 26 appearances, 9 ER over 74 outs. ERA 3.28, WHIP 1.18, K% 22.77, BB% 8.91, K−BB% 13.86, K/9 8.39, BB/9 3.28, HR/9 1.09. Last five ERA 5.79 from 3 ER and 14 outs. Four of 13 inherited runners scored, 30.77%; nine stranded, 69.23%. | 7,759 bytes, 436 ms |
| Jesse Chavez, pitcher 1434, Atlanta 2024 regular relief | 46 appearances, WHIP 1.25. All 46 original ER values exist, including 32 zeros. Production now matches two independent boxscore witnesses. The full-sample ERA remains withheld. | 10,141 bytes, 265 ms |
| Paul Blackburn, pitcher 722, 2026 postseason | Four outings, WHIP 0.33. The ERA component has zero regular-game receipts for this competition; the pooled result remains unavailable. | 5,232 bytes, 246 ms |

These are three individual read-only production requests and decoded content sizes. The first sample's current/recent rate objects matched the independently checked rehearsal. HTTP times are single observations, not latency percentiles.

## Execution, permission restoration and continuity

The preflight used the approved private manifests at `6e7eb46abc6298d946d8ad53eeabbd51e584e6cb` and the application plan at `891a1e7fe0684ced10dd8c945585674604aded1f`. A fresh PP-02 read matched the original identity, role, club and scalar preimages. Retained bytes were digest-checked. Current source/refusal dispositions, accepted final revisions, schedule witnesses, represented dates, game identities and original checkpoint proofs were checked. New checkpoints required exact credited pitching populations and the original appearance-set revision. Their completion proof includes both starters, relief rows, expected/reconciled rows and matched official lines.

A real V3 worker session held the established advisory lock and checked the signed predecessor and scheduled writer revision. The projector ran the data transaction under its normal login. Database policies constrained the permission to the projector transaction ID and backend PID while the named worker held that lock. Inserts were limited to reviewed game, allocated ID and official revision combinations. Updates were limited to the approved existing ID, game, revision and proof/timestamp columns. Existing work items were also compared to their complete preimages before update. The owner allocated only the 1,583 needed sequence values. The projector received no sequence privilege. The transaction rechecked null-only changes and all 1,795 proof postimages before commit.

The execution wrapper removed temporary policies and grants in its cleanup path. An independent database session verified the before/after relation and column grants, sequence grants, RLS settings, policies and effective permissions. The worker, publisher and legacy writer retained their original grants. The game-log correction counter and date identify the acknowledged changes. The private journal binds the source digest and previous correction metadata to each target. First-pass wall time was 182.33 seconds including the wait for the normal writer slot. The transaction timestamp was 17:48:05 UTC; the committed-and-restored result was recorded at 17:48:16 UTC on December 10. The zero-mutation repeat took 5.62 seconds and required no temporary permission. The new performance proof members serialize to 3,281,852 bytes of PostgreSQL JSON text. WAL, billed egress and hosted CPU were not individually metered. There were no purchases.

The full PP-02 read after commit matched every prior nonnull statistic and historical identity, plus exactly the authorized null fills. A separate checksum over invariant columns of all 63,595 physical game-log rows matched. Work items increased from 370 to 1,953. Full-content checksums matched for all five accounts, 20 team follows, five subscriber records and 1,013 immutable publication artifacts. Live API `010e5ce52df1b98f1ef40d55b4f77e3b2d639fe2` and scheduled writer `300e846642b5644a133bfd904ce3caf7d74247fc` retained their release identities. The release package used the existing frontend. The selected publication on inspection was 5876, with a valid committed proof and a 24-member chain to root 5849. The original signed recovery receipt remained `35632cb584feb0f06a89047c724dc8780b872c7a489421a8100ddb82f80ad191`. The recovery workload verifier independently matched the retained October 28 final for game 849799 and its 11 pitching appearances. No recovery transition was exercised.

The next ordinary scheduled V3 cycle started at 18:00:05 UTC and Render reported successful completion at 18:02:33 UTC. Its projector reported canonical checkpoint 101904. The current-generation publication was pending at cycle exit. After the cycle, independent reads reconfirmed the qualified published tip, signed recovery chain, recovery workload, account and publication checksums, all 1,795 repaired checkpoints, all 38,115 correction markers and restored permissions. The scheduled cycle used its ordinary acquisition policy; the remediation itself issued zero provider requests.

The final local PostgreSQL regression run passed 209 tests. The isolated season-source contract test passed separately, and 1,337 frontend tests passed. The private CI collection verifier assigned all 11,348 node IDs exactly once. The earlier local run used a stopped test port and encountered setup errors; the full applicable suite was rerun on the restored test port. GitHub's recorded deployed-API checks include green PostgreSQL shards, frontend, browser, migrations, dependency audit and collection accounting. The offline review implementation and its test are on private branch `codex/fundamental-statistics-authority-review` at `454806c396e6089015e820d2c3d0c40e7133014d`. That script has no connection to the live reader.

**Next decision:** review a distinct season-log comparison path for recorded regular-season Performance. Defer the 31-game pilot and the 6,827-game inventory pending that decision. [Qualification authority and acquisition recommendation](FUNDAMENTAL_STATISTICAL_AUTHORITY.md)
