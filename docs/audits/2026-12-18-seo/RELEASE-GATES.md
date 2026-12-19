# BaseballOS release gate verification

**Final production verdict — PASS.** The [production certification report](FINAL-PRODUCTION-CERTIFICATION.md) supersedes the earlier decision recorded below.

**Current production verdict: NO-GO.** Private Actions capacity was restored. On attempt 3 all nine jobs executed on the frozen revision. Six passed and three failed. Production promotion was withheld. [Production release decision and failed checks](PRODUCTION-DECISION.md)

| Component | Exact revision | Deployment or run |
| --- | --- | --- |
| Staged integrated app | `6cc08ad94cdb9ee0dbd2059294a54da7970e4a76` | Vercel `dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH` |
| Production application | `c81ebf71ec1804eba90f0b8a8fafa950a27360a0` | Vercel `dpl_EgdBD6JWAF3vanBBgpKLDD25r9zE` |
| Production reader | `67260234b70f0209f55b45437262867a776a6ec4` | Render `dep-dcij5jmgekts73f7mvk0` on `srv-d7qp8na8qa3s73d149sg` |
| Private CI integration | `839a2d0248f8e3d774e8cb2b0d33c4af90bfca92` | [Workflow 50400759137, attempt 3](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/50400759137/attempts/3) |
| App frontend tree in both candidate checkouts | `e72eee926e58f8b86559e034632acd07a4c5ca60` | [Hosted test of the integrated frontend](hosted-integrated-frontend.json) |
| Public implementation | `4b48ad492b0a6f22cb34296f26f2cd9e468dddff` | [All nine hosted jobs passed](public-ci.json) |

## Private CI and production

On the earlier second attempt all nine jobs received the account payment or Actions spending-limit annotation before execution. GitHub recorded zero executed private jobs. The capacity issue was subsequently resolved. Rerun the exact SHA, check every job, and repeat staged checks if either the evidence or the deployable tree changes. Production promotion and post-promotion certification remain outstanding. [Nine job annotations](private-ci-retry.json) · [Production alias lookup](closing-production-alias.json) · [Production reader](production-reader.json)

## Controlled performance decision

**Performance gate passed for the two disputed journeys in the controlled laboratory comparison.** The candidate reached substantive research sooner in 27 of 28 matched pairs. On mobile pitcher pages, LCP increased 28 ms while verified identity appeared 945 ms earlier and the actual workload summary appeared 148 ms earlier. In all seven visits LCP changed from generic footer copy to the dated selection. On desktop boards the incumbent footer gave way to the dated roster and median LCP fell 4 ms. Those original LCP increases did not reproduce as slower access to research. The frozen candidate retains the earlier rendering changes. Field Core Web Vitals remain unmeasured.

Both builds ran the delivered application under the canonical origin with actual HTML, JavaScript, CSS and public reader responses. Seven paired comparisons per route and viewport alternated candidate-first and incumbent-first order after an unscored warm-up. Every scored visit used a fresh browser context, empty browser cache, blocked service workers and read-only requests. The replay reused identical content hashes for each shared reader endpoint. Chromium 151.0.7922.34 used a 390 × 850 mobile viewport with 4× CPU slowdown, 75 ms response latency and 4 Mbit/s per resource, and a 1440 × 850 desktop viewport at native CPU speed with 25 ms and 20 Mbit/s. Transport delay used gzip body length and a fixed per-resource rate. The model excludes connection negotiation and bandwidth contention. Direct CDN and reader observations supplement it.

Medians below show incumbent → candidate. Identity is the first detected frame with a layout box for the named pitcher or Seattle pitching staff heading. Research evidence is the workload’s numeric summary with distinct pitching days or the team’s dated roster observation. The shared pitcher entry preserves the selected historical period. The team comparison starts on the attributed board URL after the handoff. LCP uses Chromium’s actual selected element before the test interaction.

| Route and viewport | Identity (ms) | Evidence (ms) | LCP (ms) | CLS | Click to second animation frame (ms) | Evidence faster in paired visits |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pitcher 390 | 1233 → 288 | 1613 → 1465 | 1076 → 1104 | 0.2217 → 0.0000 | 29.0 → 28.8 | 7/7 |
| Board 390 | 1256 → 311 | 1393 → 1155 | 1408 → 1172 | 0.4868 → 0.0134 | 107.2 → 106.8 | 7/7 |
| Pitcher 1440 | 363 → 93 | 484 → 457 | 336 → 148 | 0.1257 → 0.0000 | 28.6 → 28.9 | 6/7 |
| Board 1440 | 375 → 98 | 431 → 320 | 340 → 336 | 0.4736 → 0.0082 | 68.3 → 67.9 | 7/7 |

| Route and viewport | Modeled gzip JS (bytes) | JS execution (ms) | Browser layout (ms) | Critical read starts (ms) | Response ends (ms) | Response end to evidence frame (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pitcher 390 | 233391 → 243668 | 286.3 → 288.2 | 167.1 → 223.1 | 1480 → 1325 | 1560 → 1406 | 57 → 54 |
| Board 390 | 227983 → 238261 | 323.1 → 339.6 | 255.3 → 311.0 | 1271 → 989 | 1354 → 1075 | 41 → 80 |
| Pitcher 1440 | 233391 → 243668 | 70.7 → 75.5 | 48.9 → 69.2 | 442 → 409 | 472 → 442 | 13 → 16 |
| Board 1440 | 227983 → 238261 | 78.2 → 82.0 | 82.8 → 84.7 | 379 → 272 | 416 → 306 | 14 → 13 |

The CDN returned Brotli-compressed JavaScript bodies totaling 237,747 → 247,964 bytes on the pitcher and 232,070 → 242,288 on the board before interaction. The added transfer and layout work are real costs. The board started its roster request earlier and delivered the dated roster sooner at both widths. [Actual CDN transfer receipts](closing-js-transfer.json)

The two real interactions opened the Game Log tab and the documented personnel disclosure. Both completed on every visit. The raw receipt also records Chromium Event Timing where an interaction exceeded its reporting floor. These laboratory timings do not measure field INP.

The recorded pitcher research required three public reads, and the board used four on both deployments. Five separate live GETs for each endpoint yielded median end-to-end times of 1,008 ms for the pitcher profile, 432 ms for appearance filters, 323 ms for the dated workload and 227 ms for the roster. The team core consistently returned its typed freshness refusal. The board continued to show dated roster evidence. Each endpoint returned the same body digest across its five live observations. [Live reader timings](closing-live-reader-latency.json)

[All 56 browser visits and resource hashes](closing-paired-performance.json) · [Measurement script](paired-performance.mjs) · [Earlier live lab and field availability](performance.md)

## Publication refresh

A fresh, read-only capture obtained all 802 responses used by the collector: 30 team timelines, 30 team trends, 741 pitcher ledgers and the public Stories projection. The rehearsal replayed those responses to the real collector on loopback in a disposable checkout. The team publisher generated Seattle’s withheld representation from a verified club identity with no trusted publication. The pitcher ledger produced a typed refusal for the withdrawal and removed one appearance for the correction. The last state restored the original source responses. These controlled transitions never wrote to production.

The tests checked the independently expected URL set against each built sitemap. For every member they checked the initial canonical, Open Graph identity, Twitter title and description and matching WebPage structured data. They also checked generated file removal, the Yankees archive discovery link, changed game evidence in both profile HTML and its serialized research data, and retention of the previous inventory and HTML on reader failure.

[Public input manifest](refresh-reader-manifest.json) · [Frozen reproducible reader capture](refresh-reader-capture.json.gz) · [Refresh and build observations](closing-publication-refresh.json)

| Simulated publication state | Public URLs | Result |
| --- | ---: | --- |
| Current reader and delivered receipts | 716 | Inventory, registry and sitemap reproduced the frozen hashes. All 1,350 tests and all 716 built-page checks passed. |
| Refused pitcher and withheld Seattle board | 714 | Removed both HTML and JSON artifacts for both pages, removed their sitemap entries, and removed links to the refused pitcher from the generated research. Seattle history stayed available. All 1,350 tests passed. |
| Add both destinations back with corrected pitcher evidence | 716 | Kept Fernando Cruz's identity and canonical. Removed game 823505 and retained game 823509 in the profile HTML and serialized links. The inventory digest changed while the original sitemap digest returned. All 1,350 tests passed. |
| Temporary 503 reading the pitcher ledger | 716 retained | Refresh exited 1 before writing new inputs. The inventory, registry, sitemap and previously generated profile HTML retained their digests. |
| Restore original reader inputs | 716 | All three frozen input digests returned exactly. All 716 built-page checks and all 1,350 tests passed. |

The successful refreshes ran the real Node collector, frontend test suite and Vite production build in publisher order. GitHub's hosted private workflow and its production write steps did not execute. The production publisher and immutable evidence received no test data.

## Repeat staged verification

The complete Chromium and raw HTTP run finished at 23:09:58 UTC. All 716 per-URL records matched the earlier run, including response body hashes, canonical tags, social metadata, schema and post-mount document observations. All 13 census controls passed. A separate delivery run passed 12 route controls, 93 withheld profiles, 30 attributed aliases and 90 immutable edition hash checks. The five outage controls in the original certification apply to the same frozen routing code. The restored publication build was also compared directly with all 10,174 incumbent immutable files. Zero were missing, added or changed. [Restored-build byte comparison](closing-immutable-comparison.json) [Repeat census](closing-staged-census.json) · [Per-page evidence](staged-population-final.json) · [Delivery and attribution](closing-edition-delivery.json)

The first follow-up browser suite passed 146/147 while refresh tests were running. Its Finder keyboard test pressed Enter on pagination before the sorted page-one fixture response completed, then timed out waiting for the page-two request. A fresh run of the full suite on the identical tree passed 147/147 in 3.2 minutes with zero retries. The timing failure remains recorded. [Browser suite receipts](closing-browser-results.json)

## Reproduction

Use the integrated checkout above with its locked frontend dependencies and installed Python backend requirements. Create a disposable clean checkout for the refresh test. The script writes test variants and a build there. Supply a results path outside that checkout.

```sh
python verify-refresh.py /path/to/disposable-checkout/frontend refresh-reader-capture.json.gz /tmp/baseballos-refresh-results.json
python record-refresh-reader.py /tmp/current-public-reader
node paired-performance.mjs "$PROTECTED_CANDIDATE_ORIGIN" /tmp/baseballos-paired-results.json
```

The browser command requires installed Chromium and a scoped protected-stage session in `SEO_PREVIEW_COOKIE`. The private CI command is `gh run rerun 50400759137 -R NickolisK24/baseballos-sync-v3-execution`. The original certification report contains the staging census, production verification and rollback commands. [Full release procedure](CERTIFICATION.md)
