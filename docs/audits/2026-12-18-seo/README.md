# BaseballOS technical SEO certification

**Final production verdict — PASS.** The [production certification report](FINAL-PRODUCTION-CERTIFICATION.md) supersedes the earlier decision recorded below.

[Current production decision after private CI executed](PRODUCTION-DECISION.md)

The [release gate follow-up](RELEASE-GATES.md) records the controlled performance comparison, publication refresh, repeated staged certification and latest private CI decision.


See the [independent release decision and reproduction instructions](CERTIFICATION.md). The historical handoff below records the preliminary candidate.

# Technical SEO — initial audit and incomplete candidate

**Verdict: NO-GO.** 2026-12-18. Production was not changed. Application baseline checked out at `fd6b61b4716314ea791393f06a8a33f121a9d195`. This branch is not a release candidate. It contains an independent regression crawler and a narrow rendered-metadata correction, not the complete SEO foundation.

## Reproduced production evidence
The raw HTTP audit used the public production origin and no authenticated routes. See `production-baseline.json` for individual observations.

| Check | Observed |
|---|---|
| Sitemap | 39 unique URLs, all returned 200 without an HTTP redirect |
| Sitemap team pages | 30/30 execute a client redirect; self-canonical preview conflicts with destination metadata |
| Other sitemap pages | 9/9 empty initial body content and no crawlable anchors |
| Sitemap /bullpen | No canonical or og:url in initial HTML |
| Valid pitcher /pitcher/716 | 200; generic title, no canonical, empty root |
| Invalid pitcher /pitcher/999999999 | 200, byte-identical HTML to valid pitcher; API /api/bullpen/fatigue/999999999 independently returned 404 |
| Evidence query /pitcher/716?tab=workload&workThrough=2026-08-25 | Same initial HTML as base |
| /history/team/SEA | 200, generic title, no canonical, empty initial root |
| /team/ZZZ, /history/team/ZZZ, unknown route | 404; negative controls |
| /tonight | initial canonical /; excluded from sitemap |
| Verified public /api/bullpen/fatigue/716 | id 716, MLB id 518585, Fernando Cruz; no represented club name |
| Verified /api/bullpen/teams/SEA/history/research?season=2026 | team_archive_v1; SEA / 136 / Seattle Mariners; 88 verified publication dates, 10 gaps; timeline 16 results |
| /api/bullpen/pitchers | 715 active database entities; includes DH Adrian Del Castillo. Not an index eligibility inventory. |

The crawler evaluates initial HTTP HTML; it does not imply Google cannot render the app or that every listed URL is currently indexed. It flagged 39/39 sitemap URLs for at least one criterion. The generated team HTML expressly redirects via `window.location.replace` into the query-bearing Team Board, and the React route metadata sets a different canonical (repository evidence). The sitemap has no pitcher or history URLs.

## Authoritative requirements
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls — align canonical, redirect, sitemap and internal links.
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics — HTML-first rendering and correct status codes.
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap — automate larger sitemap and list preferred URLs only.
- https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors — 404 for missing resources, not successful error pages.
- https://developers.google.com/search/docs/crawling-indexing/links-crawlable — ordinary anchors with usable hrefs.
- https://developers.google.com/search/docs/appearance/core-web-vitals — distinguish real-user field data from lab measurements.

## Narrow candidate changes
- Dynamic numeric pitcher and archive route shapes no longer self-canonicalize merely because syntax is valid. Public profile response ID/MLB ID/name must match before setting the rendered title, description, social URL and canonical.
- Verified archive metadata requires the existing team_archive_v1 response contract, matching team abbreviation and supported season. Unsupported season is noindex.
- Client metadata updater synchronizes Twitter title and description, too.
- No evidence URL, data, renderer, publication, route, sitemap or backend changes were made.
- These are client-side corrections only: the API identity check does not itself establish index eligibility or fix initial HTML HTTP status codes.

## Certification gates still open
1. Fix team canonical disagreement while preserving all existing links and publication-generated social preview semantics.
2. Establish authoritative, bounded index eligibility inventory on the private production reader, reconciling qualified historical appearances, non-active entities, public research and refused records. Do not harvest all active records or all share files blindly.
3. Render meaningful initial HTML with the same evidence and identities for ordinary users and crawlers. The Vite route-entry generator is a useful extension point. Do not add a heavyweight architecture without proving the need. Resolve invalid numeric IDs at HTTP entry; distinguish 404 from upstream failure.
4. Generate sitemap from the same qualified inventory and canonical policy; certify 100% coverage and no false inclusion. No Cartesian explosion of filters.
5. Validate structured data against visible, verified content and verify crawlable links.
6. Mobile/CWV audit blocked: installed Chromium launcher references a missing binary; Google PageSpeed API returned HTTP 429 quota exhaustion. No CWV number is asserted. Measure independently before promotion.
7. Exact tested revision, full CI, staged browser/HTTP comparison, production cutover and independent production rechecks. No release until all pass.

Run the independent audit against production or a staged host:

```sh
node frontend/scripts/audit-public-seo.mjs https://baseballos.app > seo-audit.json
```

The crawler returns nonzero for failed criteria. It checks sitemap rows and negative controls only; a full certification also needs independent eligible-inventory equality, built/served page parity, structured-data validation, mobile browser tests and preserved evidence-link workflows. It is intentionally not a complete certification runner.

## Candidate test result and exact comparison

- Local candidate content tree: `d2e803d73f243212ab1f8bee5d66a7c8d853d2af` (matches the first remote candidate commit `ecdc51cf2dc7c7d3574c8326d277aa531bc1b534`).
- Full existing frontend Node suite: **1,343 passed, zero failed**. Vite production build passed (7.79s); existing main bundle size warning 793.85 kB minified / 221.64 kB gzip. This is not browser performance or CWV evidence.
- Targeted crawler and metadata contract suite: 16 passed, including 5 new tests.
- Live production Vercel deployment independently resolved by hostname: `dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE`. No production promotion was performed. The Vercel deployment response did not expose a Git SHA.
- Chromium install retry was blocked at the Playwright CDN. No mobile/browser test pass is claimed.

| Check | Baseline | Candidate source/test behavior (not deployed) |
|---|---|---|
| Pitcher 716 rendered title | Generic MLB Reliever Detail | Fernando Cruz Pitching Research |
| Invalid pitcher identity | Numeric URL self-canonicalized by client | Client withholds canonical unless ID/name/MLB ID match API |
| SEA archive rendered title | Generic MLB Bullpen History | Seattle Mariners Bullpen History & Research |
| Archive unsupported year | Generic self-canonical | noindex, no canonical |
| Twitter metadata on SPA navigation | Not updated by RouteMetadata | Synchronized title and description |
| Sitemap/initial HTML/HTTP status | Reproduced deficiencies | Unchanged; not certified |
| Production | Existing deployment | Unchanged |

A full after-release comparison is impossible until the complete remediation is staged and certified. Do not merge this branch yet.
