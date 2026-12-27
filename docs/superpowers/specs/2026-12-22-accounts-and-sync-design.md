# Accounts and sync: design

Date: 2026-12-22. Status: checked by a fresh reviewer, waiting for the owner's approval.

## Why

Repset keeps a student's progress in one browser. A student who practices on a phone and a laptop has two separate histories, and clearing site data loses everything. The backup file (Round 2) is a manual workaround. The owner wants accounts so progress follows the student, and wants the product to feel like a real one: a public homepage, and a dashboard that belongs to the student.

## Decided by the owner

- **Sign-in is optional.** Anyone can practice without an account, exactly as today. Signing in only adds sync. Nothing done before signing in is lost.
- **One saved copy per student.** The server keeps each student's progress as a single record (approach A below).
- **No passwords.** Sign-in is Google, or a code sent by email.

## Goals

- A student signs in on a second device and sees the same sets, practice tests, mistakes list, streak and test date.
- Signing in from a browser that already has progress keeps that progress.
- The app stays as fast and as offline-capable as it is now for students who never sign in.
- A student can sign out, and can delete their account and everything stored on the server.

## Not goals

- Statistics across students, teacher or parent views, sharing, leaderboards.
- Syncing a set that is in progress (the half-finished set stays on the device it was started on).
- Syncing the light/dark theme. It is a per-device choice.
- Replacing the backup file. It stays.

## What would make this a failure

- A student loses progress because of sync: a merge that drops sets, or one device overwriting another.
- One student's progress ends up in another student's account (shared family or school computer).
- The app is slower, or breaks offline, for students who never sign in.
- The server holds personal data that sign-in doesn't need, or the Privacy page says less than what is really stored.

## Approaches considered

- **A. One saved copy per student (chosen).** One table, one row per student, holding six of the eight keys the backup file holds. Devices download, merge and save back. Smallest server surface, reuses the backup code, and app data changes never need a database change. Cost: the database can't easily answer questions across students.
- **B. One table per kind of data** (sets, tests, mistakes, days). Needed only for statistics across students. About four times the server setup, and every data change in the app needs a migration. Not chosen: no cross-student feature is planned.
- **C. Firebase.** Same shape as A on a second vendor. Not chosen: the owner already has a Supabase account.

## How it behaves

### Signing in

- A new page, `/account`.
  - Signed out: a short line on what signing in does, then **Continue with Google** and **Email me a code** (an email field, then a 6-digit code field on the same page). A line links the Terms and Privacy pages.
  - Signed in: the email address, sync status ("Synced just now", "Syncing…", "Offline: will sync when you're back online", or the error), **Sync now**, **Sign out**, **Delete my account**.
- Entry points to `/account`:
  - the app sidebar foot: "Sign in" when signed out, "Account" when signed in;
  - the "Your data" card on the Progress page, which is how phones reach it (the phone tab bar has no foot links). When signed out the card says progress lives only in this browser and offers sign-in next to the backup buttons. When signed in it shows the sync status and a link to Account;
  - the set-complete screen: one quiet line, "Sign in to keep this on all your devices", while signed out;
  - the homepage header: a "Sign in" link.
- None of these appear, and the app behaves exactly as today, when the build has no Supabase settings (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Tests and local development run that way by default.
- The email option shows only when `VITE_AUTH_EMAIL=1`. Reason: Supabase's built-in email sender is for testing only, so email sign-in must stay hidden from students until the owner connects a real email service.

Why a code and not a link (changed from what was first described to the owner): Repset can be installed as an app. A link in an email opens in the mail app's browser, so the sign-in would land there and not in the installed app. A code is typed into the page the student is already on.

### What syncs

These storage keys: `history`, `mistakes`, `activity`, `daily`, `practice-tests` (finished tests only), `test-date`. Not synced: `active-run`, `theme`, and an unfinished practice test.

An unfinished practice test stays on its device, like a half-finished set. Reason: a paused module finds its questions through "the unfinished test" (`computeBootSnapshot` in `ExamRunPage.tsx`, `practiceTestBank` in `store.ts`), so swapping in another device's unfinished test would reopen the paused module against the wrong questions. For this key the synced value is the list of finished tests; the device's unfinished test is kept aside and put back in front after every merge. The test syncs once it is finished.

The saved row is `{ format: 1, keys: { ... } }`. A device that downloads a `format` higher than it knows stops syncing and shows "Update Repset to keep syncing". It never writes over a newer format.

### When it syncs

- When the app opens, when the tab becomes visible again, when the device comes back online, and within about 10 seconds of a local change. Also once right after sign-in, and on **Sync now**.
- Local changes are detected by comparing each key's current value with a fingerprint of the value at the last sync, so the modules that write progress are not changed.
- *Added 2026-12-27:* exam screens send practice too, and so does leaving the tab. A page in view asks for the account's version number every 30 seconds, and when another page opens, and downloads only when it changed. After a failure the wait between tries doubles, up to 5 minutes. An answer that isn't checked yet stays on its device, which grades it.
- Downloaded progress is never written into the browser while an exam screen is open (`/run/*`, `/test`, `/daily`, `/practice/topic/*`, `/mistakes/review`). It waits until the student leaves that screen.
- After downloaded progress is written, the page on screen shows it without a manual reload, but not while a dialog is open or the student is typing, and only on pages that show progress.
- A failed sync is silent apart from the status line, and is retried at the next trigger. Practice never waits on the network.

### Merging

For each key the device knows three things: its current value, the server's value, and the fingerprint of the value at the last sync.

1. Device unchanged since the last sync: take the server's value.
2. Server unchanged since the last sync: keep the device's value.
3. Both changed, or there was no last sync (first sign-in on a browser that already has progress): combine them with the rule for that key.

**Sync never removes a whole key.** A value that is absent, or that fails its check, counts as "no data on that side", and the other side's value is kept. This holds in all three cases. Without it, a history that the app wiped after failing its own shape check would look like a deliberate deletion and spread to every device.

*Changed after the code review:* a value on the server that this version of the app can't read is no longer treated as "no data" and replaced. It is left on the server exactly as it is, that key is skipped on this device, and the status says "Update Repset to keep syncing". Otherwise a browser still running an older copy of the app could overwrite what a newer copy saved. Clear History and Restore still replace it.

**Checks.** Each synced key has a validator with the same shape checks its loader uses (for `history`, the checks in `loadRunHistory`; `test-date` is plain text `YYYY-MM-DD`, not JSON). A server value is checked before it is used or written into the browser, so sync can never write something a loader would then wipe.

**The two deliberate replacements** are forced, not merged, when signed in:

- *Clear History* (Progress page) saves an empty history to the account too. Its dialog says "from your account and every device" when signed in.
- *Restore from file* replaces the account's progress with the backup's. Its dialog says so when signed in.

A forced key takes the device's value whatever the server holds. If the device is offline, the force is remembered and applied at the next sync.

| Key | Rule when both changed |
| --- | --- |
| `history` | Every set from both, matched by `runId`, newest first, cut to the existing limit of 50. |
| `practice-tests` | Every finished test from both, matched by `id` (same id on both: the device's), newest first. The device's own unfinished test, if any, goes back in front. Cut to the existing limit of 20. |
| `mistakes` | Every question from both. Same question on both: the lower box, then the earlier due date; the earlier `addedOn`. |
| `activity` | Per day, the account's count plus what this device added since the last sync. With no last sync, the larger count. |
| `daily` | Every day from both. Same day on both: the server's. |
| `test-date` | The device's, unless the device has none. |

*Changed 2026-12-27:* for `mistakes`, `learned` and `activity` the device keeps the last synced value itself, not only its fingerprint, so each entry goes to the side that changed it, a removal included. Each save has a name, listed in the row (`saves`), and the device notes what it is about to send: a page closed before the answer arrives doesn't count its practice twice. A question reviewed on both devices between syncs still takes the lower box.

The merge is a pure function with its own tests.

### Saving to the server

The row has a version number. A save says "replace version N". If another device saved first, the save changes nothing; the device then downloads, merges again and retries (at most 3 times per sync). This is what stops one device overwriting another.

### Shared computers

The browser remembers which account its progress was last synced with.

- Progress made while signed out, and the account is new (nothing on the server): signing in uploads it. No question asked.
- Progress made while signed out, and the account already has progress: the app asks first. "This browser already has practice on it. Is it yours?" **Add it to my account** merges. **It's not mine** replaces the browser's progress with the account's. Reason: on a family or school computer the practice may be someone else's, and a merge can't be undone.
- Same account signs in again: normal sync.
- A different account signs in: the app asks first. "This browser has progress from another account. Replace it with yours?" Yes replaces. No signs out again. The two are never merged.
- Sign out asks one thing: **Keep my progress on this browser** (it stays, marked as that account's) or **Remove it from this browser** (for shared computers; the account keeps its copy). If the last sync didn't finish, the dialog says so before removing.

Every dialog that replaces or removes the browser's progress offers **Download a backup first**. Replacing or removing also clears the half-finished set and the unfinished practice test, so the next student never sees the previous one's.

- Removing progress from the browser also opens its other tabs afresh, once the saved sign-in is gone, so none of them still shows the student who left. After signing out with the progress kept, they only stop showing the account.

### Deleting the account

**Delete my account** asks for confirmation, then removes the account and its row from the server and signs out. Progress in this browser stays, marked as left behind: whoever signs in next is asked whether it's theirs before it joins any account. The confirmation says both things.

## Server

Supabase, a new free project named `repset` in the owner's existing Supabase account. (My call: the old paused project there is left alone.) Created by Claude during the build, with the owner's approval of this design.

- Table `public.progress`: `user_id uuid primary key references auth.users on delete cascade`, `data jsonb not null`, `version integer not null`, `updated_at timestamptz not null default now()`.
- Row-level security on. A signed-in student can select, insert and update only the row whose `user_id` is their own id. No access for anyone who isn't signed in.
- A size limit on `data` (1 MB) as a check constraint, so an account can't be used as free storage.
- A database function `delete_my_account()` that deletes the caller's own user. The client can't delete users any other way.
- The schema lives in the repo as SQL (`supabase/migrations/`), so the server can be rebuilt.

The project URL and publishable key are public by design; row-level security is what protects the data. They go in Netlify's build settings and a local `.env.local` that is not committed. No secret key is ever in the repo or the browser.

## Client

- `@supabase/supabase-js` is the one new dependency. It loads only on `/account` or when the browser has a remembered account. Students who never sign in never download it.
- The offline worker already ignores other origins, so sync requests are not cached. No change expected there; the build confirms it.
- New code sits in `src/sync/` (validators, merge, fingerprints, the sync loop, the client loader) and `src/pages/AccountPage.tsx`. The storage and progress modules keep their behavior; the Progress page's Clear History and the backup card's Restore each gain one call into sync.
- `readBackup` rejected any backup that held a test date (it parsed the plain-text date as JSON). Fixed on 2026-12-22 with a test, ahead of this build.

## Copy and legal pages

- Privacy page: rewritten where it says "No account, no user database". New text says accounts are optional and lists what is really stored with an account: the email address; the progress listed above; with Google sign-in, the name and profile-picture address Google sends (Repset doesn't show or use them); and sign-in records Supabase keeps, including IP address and browser. It names Supabase and Google as the services involved and says how to delete it all. The page's meta description changes to match. During the build the list is checked against what the real project stores after a sign-in, and corrected if it differs.
- Other text that stops being true for a signed-in student is updated too (for example "from this browser" in the Clear History and Restore dialogs).
- Terms page: one added line that accounts are for students aged 13 and over. (My call. The owner should confirm it suits their audience.)
- No claim anywhere about how many students use accounts.

## What the owner has to do

Written as a step-by-step guide in `docs/accounts-setup.md`:

1. **Google sign-in:** register Repset in the Google Cloud console and paste the two values into Supabase.
2. **Netlify:** add the two Supabase settings to the site's build settings.
3. **Before email sign-in goes live:** connect an email service (for example Resend) in Supabase, then set `VITE_AUTH_EMAIL=1`. An email service normally needs a domain the owner controls; the site has none yet.

## Testing

- Unit tests: the merge rules for every key, all three cases; that an absent or bad value never removes the other side's; the forced clear and restore; the unfinished practice test staying put; a newer `format` stopping sync; the fingerprint logic; the version retry against a fake server; the three sign-in questions and the sign-out choice; the build with no Supabase settings shows no sign-in anywhere.
- Server rules: checked with SQL against the real project (one user cannot read or write another's row; the size limit; `delete_my_account`).
- Live sign-in: Google and email-code sign-in need the owner's own accounts, so the owner does the final check by following the setup guide. Claude cannot sign in as a person.
- Installed app on a real phone (Google sign-in returning to the installed app): not testable from here; listed as an open risk.

## Risks

- A free Supabase project is paused after about a week with no activity. Sync then fails quietly and practice is unaffected, but the owner has to un-pause it. Worth knowing before launch.
- Google sign-in inside the installed phone app may open in the browser on some phones. The email code is the fallback, once it is switched on.
- School Google accounts sometimes block third-party sign-in. Same fallback.

## Left to the builder

File layout inside `src/sync/`, the fingerprint function, timer details, the exact wording of status lines, and how the visible page is refreshed after a download.
