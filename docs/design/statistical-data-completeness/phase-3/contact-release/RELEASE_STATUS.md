# Barrel and situational Performance release

The replacement revisions were subsequently approved and deployed. See the [production closeout](PRODUCTION_CLOSEOUT.md) for final measurements and checks.

## Production release gate

Production remains on the accepted opponent-statistics release. Hosted test collection rejected the two approved writer-side commits. The new terminal attribution test and the new recovery-pair test each lacked a shard assignment. A rerun of either original commit would reproduce the missing assignment. The new commits register those tests and pin the resulting writer revision in the operator. Neither the writer runtime nor the approved SQL changed. The replacements require founder approval before activation. [Original writer failure](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49093613028/job/151015467118) · [Original recovery failure](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49093613559/job/151015469039)

| Component | Verified production revision | Release candidate |
|---|---|---|
| Render API | `8ccd1a9c69f176b4d2a0f9cacfd2d1679e156d5a` | `6b8714bfca1cc018136afc1c24a2e5e005aa9f7f` |
| Vercel frontend | `583518d5b7962acf81d37a1a69bb6c61fe421f3c` | `22fd6b7b167ea318b4fa71bdfbde1b4cdee8f256` |
| Scheduled writer | `aa825646130c97968c37dd92319d2961ac57ae84` | `a5a6c60e7c1f19e0decad60f1e482f2ec100a923` |
| Recovery operator | `ac473ad2b1305aef923fcba4efebaa8327bd87f4` | `560f9608913059e689456fd2fdb761a6e84388e5` |

## Hosted CI

All nine hosted checks passed for each of the API, application, replacement writer and replacement recovery operator. Both corrected manifests also passed local collection with zero missing or duplicate files or test identities. The local writer and recovery registration checks passed 69 and 71 tests respectively. [API](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49093613183) · [Application](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/49093614302) · [Writer](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49094018046) · [Recovery](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/49094017981) · [Exact job evidence](hosted-checks.json)

## Production and rehearsal evidence

The Supabase infrastructure dashboard showed **21.37 GB used of 32 GB**, leaving **10.63 GB** against the 6 GB minimum. The existing tracking relation contained **1,321,088 rows across 372 receipts**, totaling **259,448,832 bytes**, including **38,584,320 bytes of indexes**. The new fields, production row population and deployment traffic have incurred zero release-attributable database growth. Actual growth of a populated extension remains to be measured. Row security was enabled, only the owner and projector could execute the receipt function, and the tested runtime roles had no direct projection writes.

The read-only production census matched **63,511 PP-02 signatures across 1,101 pitchers**, the accepted field-level Phase 2 census including **2,136,550 qualified pitches**, and **40 held batter outcomes**. Account, follow, subscriber and immutable-publication checksums matched. The public edition 5892 traced through 40 entries to the signed root 5849, and the latest checked publication succeeded. The fresh isolated candidate recovery exercise traversed the signed predecessor chain, tested the forward and inverse revision transition, restored the fixture selector and public responses, and verified that the legacy role had no projection privileges. No production schema, writer, grants, schedule or deployment changes occurred.

The isolated 12-pitcher comparison for game 775326 reproduced **313 qualified throws**, **78 batters faced**, **77 credited terminating pitches**, and **four barrels among 43 classified balls (9.30%)**. The automatic intentional walk is counted in batters faced only. The approved implementation withholds ambiguous mid-PA responsibility and contradicted outcomes. All 12 desktop/mobile Chromium, Firefox and WebKit cases passed locally. Production-equivalent competitive replays are documented separately from future 2027 live-season verification. [Statistical controls and five splits](../contact-attribution/FOUNDER_REVIEW.md)

Live baseline HTTP reads for Boyd's 33 pitches returned 967 bytes in 1,016 ms for Performance's contact profile and 7,865 bytes in 924 ms for Arsenal's summary. Both had two in-play measurements. Production has no barrel or terminating-split fields at this gate. Post-release latency, SQL counts, selection invalidation and public statistics require the authorized transition, population and API-first deployment.

## Reference decision

A four-season FIP calibration can be independently calculated from complete rights-cleared MLB league totals. Retrosheet offers a zero-data-fee commercial alternative with required attribution, subject to scoring reconciliation. Published wOBA weights, compatible xFIP classifications and references, and official expected-statistic season rows have distinct rights and evidence requirements. No provider was contacted, no data was acquired and no purchase was made. Phase 3 remains open. [Full reference decision and source terms](REFERENCE_DECISION.md)
