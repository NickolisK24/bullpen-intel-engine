# BaseballOS production SEO certification

**PASS.** Vercel promoted the staged production build to `baseballos.app` after all nine public and all nine private CI jobs passed. Independent requests to the public hostname and live Chromium visits passed for every sitemap destination. The production census completed at `2026-12-19T00:57:31.506Z`. The release required one Vercel promotion and zero production reader, writer, database or historical publication changes. [Promotion and deployment receipts](production-promotion.json) · [Complete production census](production-certified-population.json)

## Release identity

| Component | Exact revision | Deployment or run |
| --- | --- | --- |
| Production app and certified stage | `6cc08ad94cdb9ee0dbd2059294a54da7970e4a76` | Vercel `dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH` |
| Previous production app and rollback target | `c81ebf71ec1804eba90f0b8a8fafa950a27360a0` | Vercel `dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE` |
| Live production reader | `67260234b70f0209f55b45437262867a776a6ec4` | Render `dep-dcij5jmgekts73f7mvk0`, service `srv-d7qp8na8qa3s73d149sg` |
| Public implementation | `4b48ad492b0a6f22cb34296f26f2cd9e468dddff` | [9/9 public CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/50398724903) |
| Final private verification | `1c217866efde9f155f3e392fd174f423065f6a77` | [9/9 private CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50416811971) |

The private SHA is a verification revision. The deployed frontend comes from the previously staged Vercel artifact. The release checks compared its frontend tree to the frozen integration, accounted for the restored test-only runner, and checked the unchanged application, API, data, migration and research source paths. The production domain resolved to the exact staged deployment after promotion. [Stage comparison](successor-stage-recheck.json) · [Exact private files and changes](SUCCESSOR-REMEDIATION.md)

## Private gate closure

| Gate | Frozen result | Final hosted result |
| --- | --- | --- |
| Collection and shard ownership | 11,430 of 11,449 cases owned. Three missing files contained 19 cases. | All 11,452 owned once. Zero missing or duplicated files or cases. The increase of three reflects added reader regression cases. |
| Shard 1 | 2,347 passed, 3 skipped | 2,363 passed, 3 skipped |
| Shard 2 | 2,850 passed, 3 skipped | 2,853 passed, 3 skipped |
| Shard 3 | 20 failed, 3,752 passed, 4 skipped | 3,775 passed, 4 skipped |
| Shard 4 | 11 failed, 2,440 passed | 2,451 passed, zero skipped |
| Frontend and browser | 1,350 frontend and 147 browser tests passed | 1,350 frontend and 147 browser tests passed |
| Migrations and dependency audit | Both passed | Both passed |

The repository evidence commit follows the existing audit-only CI convention. The hosted runs above identify the exact public implementation and private verification revisions that passed the release gates.

The four final PostgreSQL shards recorded **11,442 passes, 10 existing skips and zero failures**. All originally failing cases or their reader-contract successors executed. The first successor, `9737297ffbff7db1526e3b44d826eaaad22c4e87`, exposed a PostgreSQL 18 catalog difference. The final revision passed the same hosted environment. The individual classification table covers all 31 frozen PostgreSQL failures and all 19 ownership omissions. [Root causes, resolutions and exact files](SUCCESSOR-REMEDIATION.md) · [Job-level test receipts](successor-private-ci.json)

## Production acceptance

| Criterion | Before | After promotion |
| --- | --- | --- |
| Sitemap and inventory | 39 entries. All 39 returned 200 and all failed one or more criteria. Zero pitcher or team archive entries. | 716 unique URLs, 716 direct HTTP 200s. Fresh reader evidence qualified 648 of 741 pitchers. The remaining destinations are 30 boards, 30 team archives and eight fixed pages. Zero missing or extra entries. |
| Canonical identity | 30 self-canonical team entries handed off using JavaScript. | All 716 have one self-canonical in initial and rendered HTML. All 30 historical team aliases return 308 and preserve campaign and share attribution. |
| Discovery and rendering | Nine sitemap pages had no meaningful initial body or anchors. | Every destination has a heading and native links in initial HTML and is reachable through links starting at the homepage. All 716 are allowed by the live robots.txt. |
| Metadata and structured data | Generic pitcher and archive output. Conflicting club identities. | 716 unique titles and descriptions, matching canonical and social metadata, and syntactically valid WebPage JSON-LD with the same title and URL before and after React mounts. All 716 initial HTML digests match staging. |
| Errors, filters and exclusions | An unknown numeric pitcher returned 200 with generic profile HTML. | An unknown numeric ID, malformed IDs and unsupported archive parameters return 404. All 93 verified sparse profiles return 200 with noindex and no canonical. Private destinations, duplicate parameters and the unpublished Stories surface pass their controls. |
| Evidence, social sharing and application workflows | Existing immutable editions, externally distributed links and dated research form the preservation baseline. | All 90 linked edition HTML bodies match their original SHA-256. All 30 attributed aliases and all 12 supplementary delivery controls pass. At 390 and 1,440 pixels, a keyboard opened the board disclosure, the dated pitcher workload opened Game Log, and the archive led to the original edition bytes. |

The census used the independently reconciled inventory, contacted the production hostname directly and loaded every route in Chromium. All 13 census negative controls passed. The five temporary-outage cases were exercised on the recorded fault-injection deployment using the frozen routing implementation. Production verification used a healthy reader. [Raw and rendered observations for every URL](production-certified-population.json) · [Edition hashes, alias destinations, sparse profiles and route controls](production-certified-delivery.json) · [Crawler directives](production-certified-robots.json) · [Live browser workflows](production-certified-workflows.json) · [Reader outage cases](upstream-outage.json)

| HTTP and HTML example | Incumbent production | Certified production |
| --- | --- | --- |
| `/team/SEA` | 200, self-canonical with JavaScript replacement | 308 to the attributed board. The clean board returns 200 with 13,348 HTML bytes and 21 initial links. |
| `/pitcher/716` | 200, 1,821 bytes, generic reliever metadata | 200, 12,583 bytes, Fernando Cruz in the title and 23 initial links. |
| `/pitcher/999999999` | 200, same 1,821 bytes as the valid pitcher | 404, 238 bytes and a noindex response header. |
| `/history/team/SEA` | 200, 1,812 bytes, generic history title | 200, 20,257 bytes, Seattle Mariners in the title and 40 initial links. |
| `/history/team/SEA?season=2099` | 200, same body as the valid archive | 404, 238 bytes and a noindex response header. |

The public production homepage returned 18,635 HTML bytes with 79 links. The incumbent homepage had zero initial links. [Incumbent HTTP and HTML](independent-http.json) · [Incumbent negative controls](independent-controls.json) · [Production invalid-response bytes](production-promotion.json)

The bounded inventory digest was `5600be25bb05c9122e0eb6ebf62ca9d32ec5e5f7a4eb396f2800e42afaedf310` before and after promotion. The publication rehearsal withdrew a profile and board (716 → 714), corrected evidence and restored both (714 → 716), retained the prior artifacts during a reader 503, and reproduced the original hashes on restoration. The staged build comparison found zero missing, additional or changed files in the 10,174 immutable publication files. Production delivery verified the 90 archive-linked editions over HTTP. [Inventory input](independent-qualified-inventory.json) · [Publication refresh](closing-publication-refresh.json) · [Immutable build comparison](closing-immutable-comparison.json)

## Performance and measurement limits

The matched laboratory comparison used seven alternating pairs per route and viewport. On mobile pitchers, median time to verified identity improved from 1,233 to 288 ms and workload evidence from 1,613 to 1,465 ms. LCP moved from 1,076 to 1,104 ms as the selected element changed from footer text to dated research. CLS fell from 0.2217 to zero. Mobile board evidence improved from 1,393 to 1,155 ms and LCP from 1,408 to 1,172 ms. Across both widths, research appeared sooner in 27 of 28 pairs. The additional transferred JavaScript was 10,217 bytes on pitchers and 10,218 bytes on boards. [Paired measurements, responsiveness, network methodology and costs](RELEASE-GATES.md#controlled-performance-decision)

The production laboratory series recorded 24 visits across four routes, two viewport widths and three repetitions. Each ran on the workstation's live network. Field Core Web Vitals and field INP remain unavailable. Search-engine indexing and rankings are outside this technical delivery measurement. [Live laboratory visits](production-certified-lab.json) · [Field availability](field-availability.json)

| Production lab route | Mobile median LCP / CLS | Desktop median LCP / CLS |
| --- | ---: | ---: |
| Shared Seattle board | 660 ms / 0 | 764 ms / 0.0086 |
| Dated pitcher workload | 1,392 ms / 0 | 320 ms / 0 |
| Seattle archive | 300 ms / 0 | 996 ms / 0 |
| Methodology | 312 ms / 0 | 344 ms / 0 |

All 24 production visits completed without a JavaScript page error or horizontal overflow. All six pitcher visits switched to Game Log and every archive visit exposed publication links. The paired comparison above controls the regression decision. These live medians record post-promotion delivery.

## Reproduction and rollback

Run the independent reader reconciliation, then the census, delivery checks and live workflows. Set CHROME_BIN to a compatible Chromium executable when Playwright's default browser is unavailable.

```sh
python3 docs/audits/2026-12-18-seo/reconcile.py /tmp/baseballos-live-inventory.json
cd frontend
node scripts/certify-public-search.mjs https://baseballos.app /tmp/baseballos-live-census.json /tmp/baseballos-live-inventory.json
python3 ../docs/audits/2026-12-18-seo/verify-delivery.py https://baseballos.app /tmp/baseballos-live-delivery.json
node ../docs/audits/2026-12-18-seo/verify-live-workflows.cjs /tmp/baseballos-live-workflows.json
node scripts/measure-search-journeys.mjs https://baseballos.app /tmp/baseballos-live-lab.json
```

The rollback target is Vercel `dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE`. From the linked BaseballOS project, run `vercel rollback dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE --yes --scope nickolisk24s-projects`. Verify the alias resolves to the incumbent SHA shown above, then check robots.txt, its 39-entry sitemap, an immutable edition and a dated pitcher link. The rollback operates entirely on Vercel. [Rollback baseline](production-promotion.json)
