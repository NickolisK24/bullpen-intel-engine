# BaseballOS technical SEO release decision · December 18, 2026

**Final production verdict — PASS.** The [production certification report](FINAL-PRODUCTION-CERTIFICATION.md) supersedes the earlier decision recorded below.

The [release gate follow-up](RELEASE-GATES.md) records the controlled performance comparison, publication refresh, repeated staged certification and latest private CI decision.


**NO-GO for production promotion.** The incumbent was independently recrawled after staging. Production still serves 39 sitemap URLs. The candidate serves 716. All production observations below describe the incumbent. The staged deployment has no baseballos.app alias. On December 18 at 22:32:53 UTC its final full census passed 716/716 URL checks and 13/13 negative controls with zero findings. The required private CI workflow could not start. Performance evidence and the release decision are detailed below.

## Release gates

| Criterion | Decision and evidence |
| --- | --- |
| Canonical identity and crawlability | Final raw HTTP, initial HTML and Chromium results for every sitemap entry, including initial link reachability from the home page, are recorded in the [full census](staged-population-final.json). The [individual incumbent and candidate responses](before-after.json) pair status, title, size and body digest by URL. |
| Sitemap and eligibility | The public reader reconciliation identified 741 contributors across 30 archives. Of those, 648 qualified and 93 were withheld. Thirty boards, 30 archives and eight fixed destinations complete the 716-URL population. Scope is the 2026 publication cohort. [Inventory reconciliation](reader-reconciliation.json) |
| Metadata and structured data | The full census checks unique titles and descriptions, one canonical, social metadata and WebPage JSON-LD against both initial HTML and the rendered document. All qualified entity records carry identity and dated source evidence. [Page-level validation](staged-population-final.json) |
| Error handling and exclusions | Thirteen census controls cover invalid IDs, malformed paths, unsupported and duplicated season values, private, refused and unpublished pages, insufficient content, team aliases and duplicate team parameters. Five additional fault-injection controls distinguish HTTP 503 from confirmed absence and verify Retry-After. [Negative controls](staged-population-final.json) · [Outage drill](upstream-outage.json) |
| Application and historical integrity | All 90 published edition responses matched the original bytes, all 30 attributed handoffs preserved their parameters and all 93 sparse profiles returned 200 with application-owned noindex. All 10,174 immutable built files matched. The integrated browser suite passed 147/147, including accessibility, keyboard navigation, archive filtering and research deep links. [Delivery probes](staged-edition-and-link-delivery.json) · [Local test results](local-verification.json) |
| Performance | Layout stability improved. Mobile pitcher LCP increased from 472 to 1,544 ms and desktop board LCP from 392 to 688 ms. The LCP element changed from transient footer copy to research content. Mobile pitcher identity appeared in 296 ms versus 1,407 ms. The measurements do not establish a blanket no-regression or field Core Web Vitals pass. [All eight route and viewport comparisons](performance.md) |
| Automated verification | Public GitHub CI passed all nine jobs. The integrated hosted frontend passed 1,350/1,350. Private GitHub CI failed before any of its nine jobs started, blocking release and end-to-end publication verification. [Public CI](public-ci.json) · [Hosted frontend](hosted-integrated-frontend.json) · [Private CI](private-ci.json) |
| Production promotion and verification | Withheld. baseballos.app continues to serve the incumbent. Its live sitemap has 39 URLs and all 39 fail at least one acceptance criterion. No production observation represents the staged candidate. [Domain recheck](production-recheck.json) · [Production deployment](production-alias-recheck.json) |

GitHub run [50400759137](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50400759137) records the private failure. Public run [50398724903](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/50398724903) records the passing public checkout. The account owner must restore private GitHub Actions billing or spending capacity. At the time of this first decision, publication refresh and the performance comparison were also outstanding. The follow-up completed the refresh rehearsal and controlled performance checks. Private hosted verification remains blocked. Repeat the complete HTTP and browser census on baseballos.app after any future promotion.

## Chain of custody

| System | Revision / identifier |
| --- | --- |
| Public handoff | NickolisK24/bullpen-intel-engine, b4a840a166371d3731386c2e12ac79d4d34c754f |
| Independent production app baseline | c81ebf71ec1804eba90f0b8a8fafa950a27360a0, Vercel dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE |
| Incumbent uploaded source manifest SHA-256 | e32d735faabf72983850551ea8eec1c970e2f743a09eb7a53a9e35a0bb21010d |
| Active production reader | NickolisK24/baseballos-sync-v3-execution, 67260234b70f0209f55b45437262867a776a6ec4, Render srv-d7qp8na8qa3s73d149sg / dep-dcij5jmgekts73f7mvk0 |
| Public candidate implementation | 4b48ad492b0a6f22cb34296f26f2cd9e468dddff, feat/technical-seo-discovery |
| Latest staged application | 6cc08ad94cdb9ee0dbd2059294a54da7970e4a76, Vercel dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH |
| Integrated verification checkout | 6cc08ad94cdb9ee0dbd2059294a54da7970e4a76, deployed-base application and browser verification checkout |
| Private hosted verification branch | ci/technical-seo-production, 839a2d0248f8e3d774e8cb2b0d33c4af90bfca92, frontend tree e72eee926e58f8b86559e034632acd07a4c5ca60 |
| Isolated upstream outage drill | dpl_6VhcmrFaRjCghr1cJaDjBJpyQB18, preview with an intentionally unresolvable reader hostname |

The deployed application contained changes absent from the public handoff, including previous-season research and attribution. The integrated build starts at the deployed revision and retains those changes. The private CI branch pairs its frontend with the deployed reader. The public branch records the portable implementation. Production promotion must use the integrated source and verified artifact. [Production deployment receipt](production-deployment.json)

## Independently reproduced failures and response comparisons

| Request or population | Incumbent observation | Staged observation |
| --- | --- | --- |
| Published sitemap | 39/39 HTTP 200, 39/39 failed one or more page checks | 716 entries, encompassing 648 profiles, 30 boards, 30 archives and eight fixed pages |
| 30 legacy team URL entries | HTTP 200 with JavaScript location replacement. Initial canonical on legacy path, different rendered canonical | HTTP 308 from legacy URL to attributed interactive board. Sitemap points to clean canonical board URL |
| Nine other sitemap destinations | Initial body had zero visible characters and zero anchors | Eight eligible fixed routes include initial research/navigation. The refused Stories projection is excluded |
| /team/SEA | Initial page canonically identified /team/SEA, rendered generic MLB Team Bullpens title | HTTP 308 to /bullpen?view=board&team=SEA&source=share. Clean board returns 200, 13,348 bytes, Seattle Mariners Bullpen Read |
| /pitcher/716 | 200, 1,821 bytes, generic MLB Reliever Detail title after rendering | 200, 12,583 bytes, Fernando Cruz Pitching Research, dated relief game links |
| /pitcher/999999999 | 200, same 1,821 bytes and SHA-256 as /pitcher/716 | 404, 238 bytes. The reader's typed missing-identity response independently confirms absence |
| /history/team/SEA | 200, 1,812 bytes, generic MLB Bullpen History title | 200, 20,257 bytes, Seattle Mariners Bullpen History & Research, dated editions and coverage |
| /history/team/SEA?season=2099 | 200, same bytes as the valid archive | 404 with noindex |
| Active directory | 715 entries, including a designated hitter. Excluded profiles and qualified historical pitchers cannot be inferred from active status | Archive and appearance evidence independently qualify 648 profiles, including 218 outside the active directory |

The original Vite entry templates returned an empty root. The legacy team distribution HTML had its own canonical and client-side handoff. Vercel's generic pitcher rewrite accepted any syntactically numeric ID. Initial and interactive metadata were maintained separately. [Raw HTTP census](independent-http.json) · [Browser observations](independent-browser.json) · [Negative controls and body digests](independent-controls.json) · [Live production recheck](production-recheck.json)

## Canonical and index eligibility contract

| Request class | Decision |
| --- | --- |
| Public team board | A dated, named distribution receipt with snapshot ID, generation date, data-through and authority metadata qualifies the board. Use /bullpen?view=board&team=ABBR. Preserve team source, tab, campaign and evidence parameters on navigation. |
| Public team history | A matching team ID/abbreviation and verified, revision-bearing 2026 archive editions qualify /history/team/ABBR. Use verified coverage counts and notices on links to original editions. |
| Public pitcher | Start with named contributors from qualified team archive trends. Require positive MLB ID, matching internal ID, at least two distinct dates among the latest five 2026 relief appearances with confirmed processing, resolved team attribution, final games and official revision digests. Use /pitcher/ID. Current roster membership is immaterial. |
| Known pitcher with sparse or refused evidence | Preserve profile access, send noindex and omit from all sitemap and profile discovery lists. 93 identified candidates failed the dated evidence rule. |
| Nonexistent, malformed, unsupported | Return 404. Confirm unknown numeric identities through the typed appearance-ledger response. Invalid syntax can be rejected without a reader lookup. |
| Temporary reader failure | For an unresolved identity, return 503, Retry-After 60 and noindex. Previously verified static research pages remain available with dated evidence. |
| Stories, private and unpublished | Withhold Stories whenever its publication projection refuses the snapshot. Keep sign-in, private destinations and unpublished records outside the sitemap. |
| Parameter variants | Canonicalize supported research filters, tracking parameters, and legacy board IDs to their entity. Repeated parameters are outside the sitemap. Unsupported history season combinations return 404. Supported 2023–2025 games views use the season-neutral entry and noindex. They omit the 2026 publication snapshot and its canonical. Existing deep links remain usable. |
| Historical boundary | The independent pitcher population is the frozen 2026 publication-backed archive cohort. No exhaustive pre-2026-only pitcher census was established. Prior-season games remain available through the interactive archive. |

The frozen inventory retains evidence dates, game IDs, team references, source revisions and exclusion reasons. Ninety edition references retain their historical notices. Public metadata uses descriptive, dated information. WebPage JSON-LD identifies the canonical page by URL and title. It claims no review score or sports rich-result eligibility. [Qualified evidence and exclusions](../../../frontend/research/search-inventory.json) · [Independent reconciliation](reader-reconciliation.json) · [Complete sitemap](../../../frontend/public/sitemap.xml) · [Independent census input used by Chromium](independent-qualified-inventory.json)

## Rendering and change history

The Vite build renders the existing React application layout with StaticRouter, reuses its Vite JS and CSS assets and embeds the same dated evidence that the interactive application retains. Native anchors and disclosure controls connect the directory, boards, archives, pitcher profiles, editions and official game evidence. Edge routing chooses prerendered HTML for qualified entities before generic SPA fallbacks. Two existing publication workflows refresh the registry and sitemap. The build fails when receipts and the frozen compact registry disagree.

| Change | Purpose |
| --- | --- |
| c6987780d | Collect qualified identities, generate static research entries, automate the sitemap and integrate discovery links |
| dfcbbca37 | Run eligibility checks ahead of generic SPA rewrites after deployed negative-control failure |
| 2787117ff | Retain dated content in the actual app layout, enforce story publication status |
| 6170ecf7f | Confirm typed absence separately, preserve supported season bookmarks, extend HTTP and browser verification |
| 2be836a0f | Reserve loading space after measuring footer and archive-control layout shifts |
| a766ce912, 166b2b68a | Independently export the reconciled inventory, test both initial and rendered social and structured data, and render the verified pitcher name while live research loads. Align test version pins with the canonical December 16 constitution, experience standard and roadmap while retaining the historical record assertions. |
| Production-compatible integration | Preserve private research tabs, historical filters and telemetry. Protect the selected workload summary from incomplete reader fields. Update browser assertions for the deployed History tab, dated labels, season selection and attributed offseason search. |

The initial deployment dpl_EzyAdqafrZhQTD9KwHGz4nnqDUSt exposed a real routing-order bug. The following preview dpl_CqzNtoGWYL73DuB1AmmiZd6fnh9A returned the corrected 404. The earlier production-target stage dpl_A4TH6EjSdsgQkWV8coQ6rH988ZVB passed the full 716-entry HTTP and rendered census. Deployment protection adds its own noindex header on staged hosts. The runner separately checks application directives, production-origin canonical URLs and post-React metadata. Its Chromium staging transport serves actual staged response bytes under the production UI origin so the live reader's origin restrictions apply. Raw HTTP checks use the deployment hostname directly. The population crawl samples the document 200 ms after React mounts. The separate journey checks wait 4.5 seconds, inspect selected tabs and follow through to Game Log. Automated browser visits block writes, including telemetry. They establish preservation of attribution parameters and workflows. They do not establish ingestion of a new production telemetry event. [Earlier full staged census](staged-population-first-pass.json) · [Isolated reader outage drill](upstream-outage.json)

The complete patch and changed-path register is available in [changes.md](changes.md). A 93-profile check exposed an unnecessary fallback reader request for known sparse records. Under reader latency, 46 returned 503 on an intermediate deployment. The final registry retains the 93 verified, insufficient-content identities separately and serves their nonindexable research workflow without a second lookup. Unknown identities use one typed identity check. A separate final correction preserves the season-neutral initial entry for prior-season games. [Intermediate withheld-profile observations](intermediate-withheld-lookup.json)

## Application and publication integrity

The deployed and integrated applications have the identical Git tree for frontend/public/share, 263b39f442d70c44aae0f93984ff410b7f7c8acb. An independent byte comparison of all 10,174 built immutable files found zero missing or changed. All 90 edition links collected from the 30 qualified archives returned the exact publisher bytes on production and staging. The workflow probes exercise the attributed team shortcut, a 2025 season bookmark, a dated pitcher workload deep link and its Game Log tab, image delivery, malformed paths and withheld profiles. [Complete built artifact comparison](immutable-build-comparison.json) · [Production edition hashes](production-edition-bytes.json) · [Staged edition hashes and handoffs](staged-edition-and-link-delivery.json)

The comprehensive census checked each sitemap row for HTTP 200, a unique canonical and title/description, initial heading and anchors, agreement between Open Graph, Twitter and the canonical URL, JSON-LD page identity, React-rendered metadata, and graph reachability from the homepage. An intermediate protected build returned two SSO redirects immediately after access setup. These requests were treated as failures and rerun. A subsequent full run on dpl_BiRCTR6dciwCNdFu2fumjWWqYGvw passed all 716 rows and 13 controls. [Per-destination receipts](staged-population.json)

## Reproduction and rollback

From the repository root, install the frontend lockfile with npm ci and install Playwright Chromium. Run the following in a clean candidate checkout with its production-compatible reader. The Python comparison independently reads all 30 archives and all 741 candidate ledgers and exits on identity, evidence or inclusion differences.

```sh
python3 docs/audits/2026-12-18-seo/reconcile.py /tmp/baseballos-independent.json
cd frontend
node scripts/collect-search-inventory.mjs https://baseballos-api.onrender.com /tmp/baseballos-inventory.json
node scripts/refresh-search-inventory.mjs /tmp/baseballos-inventory.json
npm test
npm run test:browser
npm run build
node scripts/certify-public-search.mjs https://baseballos.app /tmp/baseballos-production-cert.json /tmp/baseballos-independent.json
node scripts/measure-search-journeys.mjs https://baseballos.app /tmp/baseballos-production-lab.json
python3 ../docs/audits/2026-12-18-seo/verify-delivery.py https://baseballos.app /tmp/baseballos-edition-cert.json
```

For staging, substitute the protected deployment origin and provide its scoped session in SEO_PREVIEW_COOKIE. Preserve the inventory, per-URL status and body digests with the deployment identifier. Run the exact production command again after any promotion. For a rollback, run `vercel rollback dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE --yes --scope nickolisk24s-projects` in the linked BaseballOS project and check `vercel rollback status`. This restores the prior deployment to the production alias. Verify its certified source revision, robots.txt, sitemap, a distributed share URL, a team handoff and a pitcher evidence link. The candidate requires no database migration, reader rollout or historical publication rewrite. [Staged deployment receipt](staged-deployment.json) · [Production alias recheck](production-alias-recheck.json) · [Live reader receipt](production-reader.json)

## Search guidance applied

Consolidate duplicate signals on one URL, publish ordinary discovery anchors in initial HTML, and return a meaningful HTTP failure for a missing resource. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)

Publish preferred URLs in the sitemap and describe only visible, verified content with structured data. Evaluate real-user Core Web Vitals independently of synthetic lab runs. [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) · [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)

## Hosted and local verification

The handoff frontend suite independently produced 1,343 passes. The public implementation suite at 2be836a0f produced 1,344 passes. The production-compatible frontend at 6cc08ad94 produced 1,350 passes locally. A separate Vercel build executed the same 1,350 tests before the application build and passed all of them. Its isolated test command used the CI default API environment, then restored the deployment environment for the build. [Hosted test and build receipt](hosted-integrated-frontend.json)

The private GitHub workflow could not start its jobs. GitHub identified account payments or the Actions spending limit as the cause. The earlier private reruns failed at the same account gate. Restoring private Actions requires the account owner. Vercel verified the integrated frontend. The private GitHub workflow also requires migrations, dependency checks and four PostgreSQL shards. [Private run](private-ci.json) · [GitHub billing annotation](private-ci-annotation.json)

The first complete public backend run identified stale September/August version assertions against the already-adopted December standards. The corrected tests still verify the previous revision history and exact September work-package sequence and now check their December authority boundary. The three affected local test files passed all 85 cases. The canonical documents and production database schema were preserved.

## Performance method

Each laboratory series uses three fresh Chromium contexts per route at 390 and 1,440 CSS pixels. It records navigation TTFB, LCP and the maximum layout-shift session window, tests horizontal overflow, follows the shared board, opens a dated workload selection, switches to Game Log, and counts immutable archive links. Staged and protected-incumbent measurements use the same canonical-origin response transport. These runs use the workstation and its network without emulated CPU or cellular throttling. The results cannot be interpreted as 75th-percentile field measurements. The PageSpeed endpoint returned HTTP 429 for daily quota exhaustion. Vercel Speed Insights reports disabled and hasData false. No field INP or CrUX pass was established. [Field availability receipt](field-availability.json). [Production lab observations](performance-before.json) · [Protected incumbent control](performance-incumbent-protected.json) · [Intermediate staged lab series](performance-staged.json)

The initial two-step fallback could return a transient 503 during the complete withheld-profile sweep. After the retained-identity correction, all 93 verified sparse profiles returned 200 with an application-owned noindex signal and no canonical. All 30 attributed club aliases preserved the campaign and share source, and all 90 original editions matched their SHA-256. The outage preview verified five controls, including a retained sparse profile, an eligible static profile, two unregistered numeric IDs and a malformed ID. [Final route and byte checks](staged-edition-and-link-delivery.json) · [Final outage checks](upstream-outage.json)

The candidate uses 985 distinct MLB Gameday links drawn from independently qualified records. Three sampled official links followed MLB's redirect to the game-specific URL and returned HTTP 200. All linked game IDs in the inventory were compared against reader evidence. [Official game-link sample](official-game-links.json)

A selected private PostgreSQL 16 rehearsal initially passed 130 tests and failed 26. The isolated SQLAlchemy fixture lacked the historical session view installed separately by the writer. The private verification branch now installs the real writer view and its source tables in disposable fixture schemas using the DDL from writer revision 582229cf3bab1fb674d1e7f31531e69289de0be7. All 156 ledger, historical context, share, distribution, and attribution tests passed on rerun. The private distribution workflow assertions also passed 6/6.
