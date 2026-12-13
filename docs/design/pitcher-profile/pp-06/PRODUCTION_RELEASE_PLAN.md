# Production release plan

Review branch in both repositories: `codex/pp06-arsenal`. Backend candidate `42e9993491b21f2b05d88360ba27a8f1290c5bb1`; frontend code `e7e0b74b431db7883c3a1dc1551dd3e05d98b8ef`. Production remains on the baseline in VERIFICATION.md.

## Decision requested

Approve the exact private-backend DDL at `backend/sql/review/arsenal_tracking.sql` and receipt-bound population via `backend/scripts/project_arsenal_tracking.py`. Only isolated PostgreSQL has exercised the change. The relation stores the evidence fields consumed by this module and references existing pitch-event and review identities. Its composite primary key identifies a pitch within a receipt revision. It carries no canonical pitching line, independent game identity, source blob, or historical publication. The DDL clears inherited default grants on the new table, enables row security and grants SELECT on this relation to the product API. Existing table grants and raw-source permissions are untouched. No application role receives write access.

## Execution order

1. Run hosted CI on the exact private and application revisions. Record current database grants, disk headroom, current API/frontend revisions and representative public controls. Review the number of distinct latest positive daily receipts to populate. Pilot resource measurements in VERIFICATION.md are isolated measurements.
2. Apply the DDL transactionally through the authorized database operator. Verify grants, policy and absence of raw-source access under the actual API login. Retain the previous API until those checks pass.
3. Populate a pinned date using the authorized operator mechanism. Open a repeatable-read transaction, call `project_date(cursor, represented_date, review_id)`, and commit only on success. The helper takes the existing pitch-projection transaction lock, validates retained source digests, official ordinals, participants, current fingerprints, field exceptions and the complete thrown population. Release the transaction between dates and give ordinary synchronization priority. Missing, superseded and contradictory evidence fails closed. A second pass compares all rows and inserts zero. Do not grant a permanent projector write privilege. If the established operator cannot execute within its security boundary, hold that step for review.
4. Check source controls for game 775326 and remeasure with the production API login. Batch remaining valid retained receipts under reviewed storage and execution limits. No provider requests are needed. Future positive or corrected daily receipts need the same retained-date projection before new fields are visible. Existing source consumers and writer scheduling remain independent.
5. Deploy private API, verify PP-02/PP-04 totals, missing fields, corrected identities and latency, then deploy the frontend. Check lazy loading, before/after filters, batter limits and mobile containment.
6. Roll back frontend first, then API, and stop projection. The prior readers ignore this table. Preserve the projection for inspection; any later removal is a separately controlled database operation. Canonical pitch evidence and immutable publications remain intact.
