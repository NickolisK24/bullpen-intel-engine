# Public batter outcome correction

The Game Log now withholds an individual batter outcome when the historical projector verifies that the stored play conflicts with a bound official source. A change in this evidence invalidates the affected appearance detail identity. Both original observations remain available for reconciliation.

## Production verification

| Game | Official at-bat index | Stored outcome | Later official outcome | Public outcome |
|---:|---:|---|---|---|
| 822934 | 26 | single | field_error | Unknown |
| 824074 | 74 | field_error | single | Unknown |
| 823992 | 19 | caught_stealing_home | pickoff_caught_stealing_home | Unknown |
| 824903 | 24 | double | field_error | Unknown |
| 824983 | 76 | single | field_error | Unknown |
| 823525 | 42 | field_error | single | Unknown |
| 823035 | 65 | field_error | single | Unknown |

The retrospective covered all nine distinct games with this verified refusal in the checkpoint 292 journal. The remaining two games, 823043 and 823690, had local pitcher-identifier differences only. They produced no outcome holds.

Two isolated PostgreSQL replays and two guarded production replays each returned seven appearance-scoped evidence records. Repeat executions reused the same observation identities. All seven stale public detail identities returned HTTP 409. The seven pitching lines, pitch sections, batter order and other outcomes matched their captured responses. Four unaffected appearance controls matched their earlier full responses and detail identities, including a 99-pitch sequence. The provider request ledger digest stayed unchanged throughout correction.

The backend revision and both nine-job hosted CI runs are recorded alongside the 46 targeted regression results. The frontend and scheduled writer retained their previous revisions. Public evidence uses existing catalog access. Before and after permission and policy digests matched. The original signed recovery proof, account and immutable publication checksums and 63,511 appearance signatures were verified.

## Future checkpoints

The guarded campaign projector records the scoped disagreement after the refused transaction rolls back and before releasing exclusive writer authority. The public reader withholds the affected scoring claim, or the affected sequence when its identity or order cannot be established. A newer qualified source must revalidate the stored sequence before a hold clears. Each historical checkpoint checks public responses for newly recorded batter-outcome holds.

At the July 31 campaign boundary, the bound official boxscore fields also matched the seven public pitching lines. Game 822875 subsequently exercised the refusal handler during ordinary campaign execution. The public sequence retained its order and withheld at-bat 58.

Game 823519 requires changing a fifth protected checkpoint column. The bound source has 61 plays while marker 204 records 62 seen and 61 stored. The projector rolled back. The before and restored permission journals matched, with no leases, outstanding locks or orphaned checkpoints. A read-only preflight now checks this condition before attempting projection and preserves the batter-refusal check. The campaign reused the retained sources and continued with independently supported games.

## Post-release public readback

Across the remaining 2026 dates processed after checkpoint 292, Game Log withheld 27 additional contradicted outcomes in 27 games. Each affected appearance returned an ordered batter sequence with the disputed outcome set to null. The game-specific readbacks sit alongside this report. The seven original reproductions are recorded separately in [public-result.json](public-result.json).

The July 2023 campaign milestone verified 1,331,639 qualified pitches in 39,285 appearances. It also verified the 63,511 Phase 1 signatures, account and immutable publication checksums, database security and signed recovery. The [monthly register](../PROGRESS.md) records subsequent measurements. The [daily source dependency register](outstanding-daily-dependencies.json) identifies missing official evidence that prevents a full daily Savant reconciliation. Independently qualified game evidence remains available.
