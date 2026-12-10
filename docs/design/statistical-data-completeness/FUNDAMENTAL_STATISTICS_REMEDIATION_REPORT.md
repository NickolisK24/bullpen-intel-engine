# Fundamental statistics remediation

**Review result.** The PostgreSQL rehearsal preserved the exact 63,511 selected keys and every previously nonnull statistical preimage. It brought 15,603 appearances into seven existing PP-05 component-rate calculations. The live system still reflects the pre-repair counts.

## What failed in the original data path

1. The player season-log source explicitly supplies BF, HBP, WP and inherited counts. Many older stored lines have nulls where those optional values were not carried forward. The present source normalizer already recognizes the fields. A selected legacy integer or boolean can also originate from a default. Provenance, rather than the presence of the column, controls a public zero.
2. PP-02 tests a completed, same-date regular-game work item, row-count reconciliation, matching source revision and an exact per-game `performance_lines` object. The selected line must agree on MLB ID, historical club and starter/relief status. There were 3,334 selected appearances with a checkpoint, **zero** matched lines, and 370 completed qualifying-date work items in the inspected table. The historic work-item proof contains other members, but lacks this performance member. Most historical games predate those checkpoints entirely.
3. PP-05 requires explicit component agreement for ER, HR and strikeout/walk domains. The K/BB domain requires consistent K, BB and BF. Inherited context additionally requires regular relief, nonnegative IR/IRS and IRS ≤ IR. Public positive-only lines without a match cannot supply those rates. The zero public receipt count has an identifiable delivery cause. The historical absence of every original statistical source value was never established.

**Chavez, Atlanta 2024.** All 46 qualified outings had explicit season-log ER and stored ER: 14 positive, 32 zero. Both retained boxscores for this selection agreed. Before repair PP-02 returned 14 known ER and PP-05 qualified 0/46. The isolated replay qualified **2/46** for ERA; the other 44 lack a retained independent boxscore. Pooled ERA stayed null. WHIP remained 1.25 over 190 outs. Of those 44 missing boxscores, 28 games have both starting clubs in the physical pitching-line population. The other 16 need more than a boxscore to demonstrate full-game reconciliation under the present rules.

## Changes rehearsed

| Arm of repair | Isolated effect |
|---|---|
| Player split primary | 38,115 existing identities, 167,120 null fills: 36,632 BF, 38,115 HBP, 38,115 WP, 27,129 IR and 27,129 IRS. The stored IR/IRS change spans relief rows; the public denominator remains regular relief. |
| Existing checkpoint | Recomputed the official appearance-set fingerprint from the pinned boxscore and restored the missing performance member for 212 regular games, covering 1,890 appearances. Existing proof members remain intact. |
| Already confirmed V3 final without work item | Reconciled 1,583 regular games and 13,713 selected lines. Each game had an accepted latest final and schedule source, a matched original boxscore, exact credited identities and sides, and agreement with all inspected nonnull counts. The physical game ledger had no additional omitted rows for these targets. |
| Remaining retained cases | Three candidate games had a different represented identity set. Of 331 regular completed work items, 88 had a retained box but did not pass the narrow restoration gate and 31 lacked a box in the indexed holdings. Never replace an existing fingerprint merely to attach a receipt. Postseason checkpoints are separately excluded. |

The private planner uses the existing correctable-field allowlist, official boxscore extractor, canonical appearance-set fingerprint and `game_receipt`. The replay used `_verify_game_completeness`, the ordinary work-item claim/completion functions and the deployed PP-02 and PP-05 readers. Source SHA, immutable final/schedule references, expected original proof or absent preimage, and exact field changes are frozen in the private review manifests. No new operational table, analytical reader or public API was introduced.

## Independent checks

A full product-shaped PostgreSQL rehearsal loaded qualified appearance scalars and real schedule sides on localhost. A local-only temporary-table pass checked compare-and-set/second-pass behavior. A subsequent repeat over the ORM-shaped database recomputed all missing-only split proposals, checked every existing nonnull stat against its preimage, verified existing proof members and found every approved receipt already present. Full PP-02 selection returned exactly the original key set after repair. Recomputed per-field PP-02 coverage and PP-05 qualified inputs appear in [after-fields.csv](evidence/after-fields.csv). The lab used fixture identities for the local primary key while preserving official MLB/game keys. No subscriber or publication payloads were copied into this lab.

For MLBAM **683769**, club 114, regular-season relief, August 1–September 25, 2026, the real Performance reader returned 26 appearances. Independent integer arithmetic gave ERA 27×9/74 = **3.28**, WHIP 3×29/74 = **1.18**, K% 100×23/101 = **22.77**, BB% **8.91**, K−BB% **13.86**, K/9 **8.39**, BB/9 **3.28** and HR/9 **1.09**. The last five had 3 ER and 14 outs for **5.79 ERA**. The inherited component for the 26 outings had 13 inherited and four scored, giving nine stranded, **30.77% scored** and **69.23% stranded**. Undefined denominators and missing components remain withheld. Across the complete rehearsal 12,013 of 48,128 applicable outings qualified both inherited counts.

The final private regression run passed **209/209** tests in 92.78 seconds against isolated PostgreSQL, covering PP-02, PP-05, performance intelligence, V3 performance, game-driven ingestion and the planner. An earlier invocation pointed at an absent local test database and generated setup errors. The complete suite was rerun against a newly created local test database. The application frontend suite passed **1,337/1,337**. [Live baseline and limitations](STATISTICAL_DATA_COMPLETENESS_CENSUS.md)

## Review limits

The rehearsal proves target-specific field and consumer effects. It does not exercise hosted writer privileges, a live rollback, cache expiry in production or a new publication. Existing public contracts still withhold zero runs without an approved explicit evidence path, unverified negative decisions and separate IBB. Historical numeric rates for an entire season remain withheld when even one necessary component does not qualify. Review commit and branch details are in the executive summary.

The local work-item rehearsal exercised the completion members required by the analytical readers. The hosted execution must also produce and preserve all ordinary operational completion members through the standard writer. [Isolated consumer results and manifest checksums](evidence/isolated-verification.json)
