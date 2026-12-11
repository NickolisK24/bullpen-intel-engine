# Historical pitch acquisition campaign resumption

**Bulk dispatch is on technical hold after four complete dates.** All 63 provider requests succeeded once, and 24 games now serve 6,911 additional pitches. Zero of four complete-date Savant captures passed production reconciliation. Independent official-game processing continued on each date, including a separate 2025 slate after the automatic-call issue surfaced. Remaining scopes have not been tested individually. [Request and checkpoint register](ACQUISITION_STATUS.json)

| Represented date | Games qualified / selected | PAs | Qualified appearances | Qualified pitches | PBP / new box / daily requests |
|---|---:|---:|---:|---:|---:|
| 2024-04-04 | 2 / 6 | 160 | 17 | 638 | 6 / 5 / 1 |
| 2024-06-17 | 6 / 9 | 466 | 48 | 1,804 | 9 / 7 / 1 |
| 2026-03-27 | 8 / 8 | 568 | 70 | 2,246 | 8 / 7 / 1 |
| 2025-03-28 | 8 / 9 | 591 | 68 | 2,223 | 9 / 8 / 1 |

## What prevents full-date qualification

Three dates contained eight games involving 14 distinct officially credited pitchers without application identities. The four missing games on April 4, three on June 17 and one on March 28 rolled back their projections. The existing D-009 resolver, run in a read-only transaction, returned `would_create` for 15 pitcher/game occurrences. All 14 MLB IDs had distinct names in the checked directory, with no matching existing or archived public identity. The projector also lacks permission to insert the optional dead-letter diagnostic into `sync_failures`. Failure dispositions were saved locally. Adding a diagnostic grant would leave the underlying identity problem unresolved. [Exact games, MLB IDs, boxes and admission plans](verified/identity-admission-plan.json)

The March 27 official slate succeeded across all eight games. The daily matcher refused game 823243, PA 4. Savant includes the opening automatic strike in its ordinal numbering. The official source records three subsequent fouls at 97.2, 99.1 and 99.0 mph, followed by a ball in play at 85.8 mph. The deployed shifted-ordinal call table recognizes foul tips but lacks the ordinary foul mapping. An in-memory replay with that single alias matched all 2,246 thrown pitches on the date and preserved the four ordinal shifts. Modified call, velocity and pitcher controls each triggered refusal. The production matcher and all source rows retain their original values. [Observed sequence](verified/2026-03-27-ordinal-exceptions.json) · [Isolated replay](verified/ordinal-isolated-replay.json)

**Recommended next decision.** Extend the previously targeted historical identity admission to the reviewed pitcher identities under the existing completed-box authority, and release the independently tested ordinary-foul mapping through the private API review process. Replay all four retained dates before dispatching another full slate. Full-date qualification for the other three dates remains subject to replay. Further official-only acquisitions are technically separable. Running the rest of the mixed campaign as-is would scale a path that produced no qualified daily capture in these four checkpoints.

## Production coverage

| Qualified measure | At resumption | After four checkpoints |
|---|---:|---:|
| Games with pitch detail | 489 | 513 |
| Complete appearance sequences | 4,387 | 4,590 |
| Thrown pitches | 143,820 | 150,731 |
| Batter sequences | 10,449 | 10,652 |
| Ordered batter rows | 90,626 | 92,411 |
| Release-speed values | 143,791 | 150,702 |
| Spin-rate values | 143,737 | 150,646 |
| Horizontal plate locations | 143,791 | 150,702 |
| Launch-speed values | 24,855 | 26,043 |

The official denominator remains 2,156,227 pitches across 63,511 competitive appearances. Relief entries with an inning and score margin increased from 8,069 to 8,224. Known entry outs remained 1,396. For every newly qualified game the independent checks compared per-pitcher totals with its box, PA order and batter identities with official PBP, and the ordered throwing-pitcher and batter identities with retained Savant rows. All 6,911 participant pairs agreed. This comparison does not certify the four daily Savant scopes. The season and competition register lists measurement-specific denominators, including fair-ball observations. Movement restrictions continue to apply. [Updated field census](RESUMPTION_CENSUS.json) · [Deployment coverage](ENTRY_resumption.json) · [Participant comparison](verified/pitch-participant-comparison.json)

## Resources and billing

Supabase Pro includes 250 GB of uncached egress per billing cycle, with overage at $0.09/GB. Spend Cap was already disabled. The dashboard showed November 15–December 15 and 213.613 GB used at dispatch. At closing it showed 214.601 GB used and zero billed uncached overage. Its shared meter can lag by an hour. The 0.988 GB organization-wide change includes other traffic. Campaign-specific invoice cost is unavailable. [Supabase pricing](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

The opening conservative forecast reserved five days at 12.715 GB/day plus 16 GB of campaign reads and a 1 GB checkpoint buffer, projecting $3.98 total shared overage. Treating the subsequent shared meter increment as recurring hourly for five days gives a stress scenario of $9.01 with the same reserves and 35.399 GB included remaining. These are estimates of shared exposure. The eight-game 2026 execution received 15,968,982 bytes on its own database connections; the nine-game 2025 execution received 14,865,216 bytes. Those socket counters exclude other processes, including separate readback checks. Neither counter establishes a billable invoice line.

Provider traffic totaled 10,175,719 wire bytes and 29,249,288 decoded bytes. Five existing boxes supplied the other required game sides. Storage allocation remained 32 GB. The physical dashboard moved from 16.27 to 16.30 GB used, leaving 15.70 GB free against the 6 GB floor. Per-checkpoint elapsed time, operator RSS, relation and index allocations, WAL movement and shared temporary-write deltas are recorded separately. CPU and memory gauges at closing showed 5% and 52%. No billing setting, infrastructure allocation or database grant was changed. [Resource measurements](RESUMPTION_RESOURCES.json)

## Integrity and resumption

All source digests and queue completions matched a fresh readback. There was one received observation and one completed attempt per acquired scope, with zero retries. The 24 completed projection receipts were distinct. Existing pitching lines compared identically before and after each checkpoint. The final independent Phase 1 signature matched all 63,511 appearances across 1,101 pitchers. Account, follow, subscriber and immutable publication checksums matched. Signed recovery root 5849 verified through tip 5880. No unresolved acquisition lease, held writer lock, temporary policy, protected column privilege or orphan projection start was found at the post-checkpoint inspections. [Retention and receipt readback](verified/retention-readback.json) · [Last checkpoint permissions and leases](verified/2025-03-28-access.txt)

The production API remained at `dfcaae8472d40341348c5981b2eef2b0b11e237e`, the frontend at `37c55398b55121c2f90c01f1d54d27d997d72042`, and the scheduled writer at `300e846642b5644a133bfd904ce3caf7d74247fc`. Resume from the source receipts in the journal. The remaining maximum is 8,302 PBP, 6,842 conditional boxes and 794 daily Savant scopes. The compressed manifest SHA-256 remains `41f9c3cf71e909f0f2f67c27e23e167fc611f17d4db78f4ffd5101509c401f28`. [Frozen manifest](../scale-validation/remaining-requests.csv.gz)

Production Game Log checks sampled the ledger, selected detail, pitch sequence and batter sequence for one pitcher in each of the 24 served games. All 96 requests succeeded in 93.8–329.4 ms with 1,238–25,241 decoded bytes. Render recorded a successful ordinary scheduled run at 03:46:18 UTC on December 11, following the last checkpoint. The preserved recovery proof and Phase 1 signature were checked separately from that scheduler exit status.
