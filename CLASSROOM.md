# The Royal Command Center

Phase 10 review build • December 28, 2026

The regular game still works without cloud credentials. The connected classroom uses one teacher account. The standalone demonstration has fictional data and no connection to your project.

## Set up a test classroom in your browser

1. **Already completed.** CyberCrown Test in The 0x-Feed! is provisioned in US West. Both classroom tables passed a rollback test. Do not rerun [school.sql](supabase/school.sql) on this project. Use that migration only on a fresh database.
2. Open [Authentication → Users](https://supabase.com/dashboard/project/benaumglfephltuwbtkq/auth/users) and create one confirmed email and password user for yourself. Copy that user's UUID. Disable public signups for this dedicated project. Students do not need Supabase accounts.
3. In [API Keys](https://supabase.com/dashboard/project/benaumglfephltuwbtkq/settings/api-keys), create a backend secret key beginning with sb_secret_. Keep the key in the provider dashboards. Never put it in chat, the repository, the HTML preview or a VITE_ variable.
4. Open the CyberCrown project on [Vercel](https://vercel.com/west-cta/cybercrown/settings/environment-variables). Under Settings, Environment Variables, add the three entries below to Preview scoped to the trusted review/phase-10-command branch. Only grant secret access to trusted builds. Use a separate project and values for Production after approval.
5. In Deployments, redeploy the review branch after adding the variables. Open its deployment URL and append **/?teacher**. Log in with the teacher email and password. If sign-in expires, sign in again.

| Variable | Value |
|---|---|
| SUPABASE_URL | https://benaumglfephltuwbtkq.supabase.co |
| SUPABASE_SECRET_KEY | Server-only secret for the dedicated project |
| CC_TEACHER_ID | Authentication user UUID, not the email address |

## Walk through with fictional accounts

1. In Classes, create Cybersecurity 1 for period 3. Add the alias wren-3. Privately copy the resulting class code, alias and recovery code. The private code is shown once. A lost code can be replaced from the roster.
2. Open the game in another browser profile. Click Join Class, enter all three values and optionally a certificate name. On a shared laptop decline importing someone else's solo save. The certificate name stays in that tab. The cloud copy substitutes the alias for the character name.
3. Create a character and wait for Synced. Assign a Royal Decree on the teacher page. After the next sync, reopen the student journal. Complete a trial, refresh the roster and check the student report and all three CSV downloads.
4. Sign out through the Class button. Use a second laptop or browser profile to resume. Confirm the original solo save remains separate. A briefly disconnected open tab can keep playing and retry on reconnect. This does not install an offline copy of the website. Keep the tab open until Synced. Unsynced drafts use local browser storage and may be lost if storage is cleared or blocked.
5. Use two sessions to check that an old version cannot overwrite a newer server save. A conflict requires rejoining. Discarding the old draft is permanent. There is no automatic merge. Have students sync and sign out before changing codes, applying overrides or changing modes.
6. Test granting elixirs, unlocking a village, resetting a defeated guardian, restoring a previous checkpoint, resetting an adventure and replacing a code. Check the override log. A replaced code invalidates the old one and cannot recover its offline draft.
7. Enable practice and rejoin. Villages open for practice and changes are temporary. End practice and confirm assessed progress is unchanged. Archive a class and check that students cannot rejoin until it reopens.

## How to read the numbers

- Accuracy counts the first recorded attempt per unique question. Repeated recorded trials are counted separately going forward. A second chance within one question is one trial. Guardian rematches are excluded. Resetting a guardian does not erase earlier answers.
- Class accuracy pools correct and attempted questions. No attempts means no grade. Activity means contact within 90 seconds. Minutes estimate visible session time from sync intervals, not focused time.
- Decrees apply per class. Existing progress counts. Minimum accuracy uses the student's cumulative results. Dates are reminders. An artifact decree selects one village.
- Saves are client-reported. Use these reports for formative review. They are not independently verified exam grades. Keep real names out of aliases. Use only school-approved storage and retention arrangements before entering student data.
- Archive retains data. The service retains up to three prior changed checkpoints and 100 recent control entries per class or student. Restore selects the most recent available prior checkpoint. Export results before a reset. Never distribute teacher CSVs or recovery codes publicly.

## Rollback

Pause classroom play, export reports, then select the previous Phase 9 production deployment in Vercel and restore it. Leave the database intact for recovery. The prior build reads the existing solo save only. Before another rollout, resolve pending drafts and repeat the test above.

[Supabase key guide](https://supabase.com/docs/guides/getting-started/api-keys) · [Vercel environments](https://vercel.com/docs/environment-variables)
