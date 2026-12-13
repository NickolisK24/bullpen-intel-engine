# Production release plan

Both repositories use the review branch `codex/pp06-arsenal`. Private implementation `387476f34f5aa2898fcb5d47cfa76129415ab5e5`. Application implementation `de72b601b80391f6530608782dee787dde421902`.

The private review branch starts at the live Render API revision. The application review branch starts at the accepted Phase 2 documentation head, which contains the live frontend. The new endpoint is additive. Both branches are local review candidates.

1. Review both diffs and run required hosted CI on the exact release revisions. The local suites and read-only comparisons are recorded in verification.
2. Release the private API first. Confirm the dated Jesse Chavez selection, Blackburn's two historical clubs and postseason, a partial sequence selection and a stale location identity. Compare the official totals with PP-02 and the matched component counts with retained source evidence.
3. Release the frontend through the existing GitHub/Vercel process. Verify Overview's one profile request, the Arsenal catalog and summary on selection, the separate location request, mobile containment and browser history. Check the existing public profile tabs.
4. If frontend rollback is necessary, restore the previous Vercel frontend. The additive endpoint remains compatible with it. Roll back the API to the previous Render revision after removing demand from the new frontend.

There are no migration, acquisition, publication, billing, infrastructure or scheduled-writer dependencies for the delivered subset. The separately identified Savant read projection would need its own approval and qualification. The public reader retains the existing Decision X restrictions.
