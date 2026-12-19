# Production certification decision · December 18, 2026

**Final production verdict — PASS.** The [production certification report](FINAL-PRODUCTION-CERTIFICATION.md) supersedes the earlier decision recorded below.

**NO-GO. Production certification is incomplete.** Private GitHub Actions capacity was restored. All nine required jobs executed on frozen private revision `839a2d0248f8e3d774e8cb2b0d33c4af90bfca92`. Six passed and three failed. All nine public jobs passed on `4b48ad492b0a6f22cb34296f26f2cd9e468dddff`. [Private attempt 3](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50400759137/attempts/3) · [Private job timings and conclusions](private-ci-attempt-3.json) · [Public run](public-ci.json)

| Private gate | Hosted result |
| --- | --- |
| Migrations, dependency audit, frontend, browser, PostgreSQL shards 1 and 2 | Passed. Frontend passed 1,350/1,350 and built successfully. Browser passed 147/147. Shard 1 passed 2,347 with three skips. Shard 2 passed 2,850 with three skips. |
| Backend test collection | Failed. Of 11,449 collected pytest cases, 19 in three files had no shard assignment. The manifest and the affected files match the deployed reader revision. |
| PostgreSQL shard 3 | 20 failed, 3,752 passed, four skipped. All failures exercised startup tests expecting legacy migration or skip behavior. The reader requires verified read-only migration authority before server startup. The startup script and affected test file match the deployed reader revision. |
| PostgreSQL shard 4 | 11 failed, 2,440 passed. Two assertions detected missing shard ownership. One flagged branch changes in protected runtime paths. One startup-lineage probe failed the reader authority check. Three historical workflow rehearsals could not load their JavaScript runner. Four writer/recovery rehearsals encountered a missing traffic attribution column in the rehearsal database. |

The private integration omitted `frontend/tests/rehearsal/historicalJourneys.mjs`. Git confirms the deployed reader revision contains that file and the frozen private verification revision deletes it. The three affected rehearsals therefore did not establish historical rollback, off-day selection or transaction-window behavior. The missing-column evidence concerns the CI rehearsal database. It does not establish the production database schema. [Shard 3](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50400759137/job/155532053472) · [Shard 4](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50400759137/job/155532053396)

| Target | Independently verified revision | Deployment |
| --- | --- | --- |
| Staged app | `6cc08ad94cdb9ee0dbd2059294a54da7970e4a76` | Vercel `dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH`, READY |
| Production app | `c81ebf71ec1804eba90f0b8a8fafa950a27360a0` | Vercel `dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE` |
| Production reader | `67260234b70f0209f55b45437262867a776a6ec4` | Render `dep-dcij5jmgekts73f7mvk0` on `srv-d7qp8na8qa3s73d149sg` |

The staged and private verification checkouts share frontend tree `e72eee926e58f8b86559e034632acd07a4c5ca60`. Fresh reader reconciliation qualified 648 of 741 pitchers. Its independent inventory matched the staged inventory byte for byte. The 30 boards, 30 archives and eight fixed pages bring the staged total to 716. Existing staged receipts cover all 716 URLs and 13 negative controls. [Revision and inventory checks](production-gate-recheck.json) · [Staged certification](closing-staged-census.json)

After CI completed, the production alias still resolved to the incumbent and the live sitemap contained 39 entries. No promotion took place. There is no post-promotion production census or production PASS for the 716-URL candidate. Resolving the deterministic private failures requires a successor verification revision and a fresh green run of all nine jobs before reconsidering promotion.
