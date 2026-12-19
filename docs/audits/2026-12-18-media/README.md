# BaseballOS Media & Press production certification

**PASS.** The [Media & Press page](https://baseballos.app/media) and both original press documents are publicly available. The permanent page is the only addition to the public search inventory.

## Release identity

| Record | Verified value |
| --- | --- |
| Deployed frontend source | `4e30135d9ab5f460eea243c09ae6968763afff4c` |
| Public implementation mirror | `f4de17408e62dfbc7de945eac655ec40d39013d8` |
| Staged and promoted Vercel deployment | `dpl_6CyzoVtgf1oyTQ6bNf6GYQ361SXn` |
| Previous production deployment / rollback target | `dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH` |
| Previous production frontend | `6cc08ad94cdb9ee0dbd2059294a54da7970e4a76` |

The release uses the existing Vite route-entry renderer, metadata registry, footer, and sitemap generator. Deployment used the established frontend-only archive. The same immutable Vercel deployment was certified on staging, promoted, and identified through the production alias. Rollback uses the project’s existing promote operation with the previous deployment ID. See [pre-promotion gates](release-gates.json) and [production alias verification](production-deployment.json).

## Documents and links

| Public download | Pages | Bytes | SHA-256 of supplied, hosted, and browser-downloaded files |
| --- | ---: | ---: | --- |
| [Official media kit](https://baseballos.app/media/baseballos-media-kit.pdf) | 5 | 1,557,517 | `a69350057dfd8c26feb25d26aa1ac3bbdf919ae6bfb5eb8c35e81856a5ce973d` |
| [Platform one-pager](https://baseballos.app/media/baseballos-one-pager.pdf) | 1 | 626,915 | `6db0fc2501c2b4eff783c06011f6ab8efa30be995875a639cfdd440ba125cc7b` |

Each PDF returned HTTP 200 directly with `Content-Type: application/pdf` and `X-Robots-Tag: noindex, follow`. Separate open and download actions were exercised in Chromium on both layouts. The native viewer reported the expected page count for each file. The external X and Instagram destinations and all eight distinct HTTPS links embedded in the PDFs returned HTTP 200. The contact link opens a message to `baseballoshq@gmail.com`. Mail routing was checked through DNS. Mailbox delivery was outside the link check. See [link results](links.json) and [browser and file results](production-media.json).

## Search, accessibility and regression evidence

- The page returned HTTP 200 with the requested title, social metadata, self-referencing canonical, structured data and meaningful initial HTML. The trailing slash variant redirected with HTTP 308. Native footer discovery was checked directly in the raw HTML of six production pages. See [native discovery](native-discovery.json).
- The sitemap grew from 716 to 717 distinct destinations, adding only the media page. The two PDFs are outside the sitemap. Independent raw HTTP and browser certification covered all 717 pages in both environments, with 13 negative and alias controls. The inventory was reconciled against 741 pitcher candidates, including 648 qualified and 93 withheld. See [staged census](staging-census.json.gz) and [production census](production-census.json.gz).
- All 10,174 immutable publication files were byte-compared to the incumbent. Delivery verification covered 90 edition references, 30 team aliases, 93 withheld identities and 12 routing controls in each environment. See [compatibility](compatibility.json), [staged delivery](staging-delivery.json.gz) and [production delivery](production-delivery.json.gz).
- Mobile (390 × 844) and desktop (1440 × 1000) browser sessions checked keyboard order across all seven links in the media content, horizontal overflow, native PDF rendering, download filenames and file bytes. Axe reported zero WCAG 2.0/2.1 A/AA violations at both sizes. Production captures were visually reviewed. See [mobile capture](production-390.png), [desktop capture](production-1440.png) and [staged browser checks](staging-media.json).
- Hosted CI passed all nine jobs in each repository. Public frontend tests passed 1,345/1,345 and all 147 browser tests passed on the first attempt. Private frontend tests passed 1,351/1,351. All 147 private browser tests also passed on the first attempt. An earlier candidate retried the existing Tonight zoom/text-spacing test TN-09. It passed three additional consecutive local runs with retries disabled. The focused frontend regression suite passed 52/52, and both backend-owned routing-integrity tests passed independently before the full hosted suites completed. See [public CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/50444026432), [private CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50444026157) and [test counts](ci-counts.json).
- The first candidate changed the order of a private-route header rule. The existing regression detected it. The final revision restores the original rule precedence and preserves the test. During the first staging census one invalid-pitcher probe returned HTTP 503. The final candidate’s complete staging and production results above include that same probe.
- Production checks of the intermediate deployment `dpl_FZpnnuLFco5xh37sm1vPJGNaBThJ` detected a missing PDF indexing header. The staging platform’s default `noindex` had satisfied the initial check. The previous production deployment was restored and its identity independently verified. An intermediate header-only route passed delivery checks but failed two static routing integrity tests. The final revision sets these headers in existing frontend hosting middleware matched only on the two PDF paths. The backend and routing-integrity tests were preserved. Certification now requires the exact application directive `noindex, follow` and the independent `nosniff` header on both files so platform defaults cannot supply a false pass.

## Reproduction

From the deployed frontend revision’s `frontend` directory, install its locked dependencies. Set `MEDIA_CHROME` to the full Chromium executable with the built-in PDF viewer and run the following, substituting the absolute path to this audit directory for `$audit`.

```sh
node "$audit/verify.cjs" https://baseballos.app /tmp/baseballos-media-browser
python3 "$audit/../2026-12-18-seo/reconcile.py" /tmp/baseballos-media-inventory.json
node scripts/certify-public-search.mjs https://baseballos.app /tmp/baseballos-media-census.json /tmp/baseballos-media-inventory.json
python3 "$audit/../2026-12-18-seo/verify-delivery.py" https://baseballos.app /tmp/baseballos-media-delivery.json
```
