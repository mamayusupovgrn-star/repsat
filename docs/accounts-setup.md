# Turning on accounts

The code for optional sign-in and sync is built. It stays hidden on the live site until you finish the steps below. Until then nothing changes for students.

What already exists:

- A free Supabase project named **repset** (region: Frankfurt). Its address is `https://qkbopfbheomwyezhrqld.supabase.co`.
- The database table and its rules (`supabase/migrations/20261222000000_progress.sql`), already applied.
- A file on this computer, `.env.local`, holding the two settings the app needs. It is not in git.

Menu names in the Google and Supabase dashboards change now and then. If a name below is slightly different, look for the closest match.

## 1. Register Repset with Google

1. Open <https://console.cloud.google.com/> and create a project (any name, for example "Repset").
2. Go to **APIs & Services → OAuth consent screen**. Choose **External**. App name: `Repset`. Add your support email. Scopes: `email`, `profile`, `openid` (the defaults).
3. On the same screen, **publish the app** (move it from "Testing" to "In production"). While it is in Testing, only the test users you list can sign in.
4. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**. Type: **Web application**.
   - Authorised JavaScript origins: `https://getrepset.vercel.app` and `http://localhost:5173`.
   - Authorised redirect URI: `https://qkbopfbheomwyezhrqld.supabase.co/auth/v1/callback`
5. Copy the **Client ID** and **Client secret**.

## 2. Give them to Supabase

1. Open <https://supabase.com/dashboard>, project **repset**.
2. **Authentication → Sign In / Providers → Google**: switch it on, paste the Client ID and Client secret, save.
   The secret goes here and nowhere else. Never put it in the repo, in Vercel, or in a chat.
3. **Authentication → URL Configuration**:
   - Site URL: `https://getrepset.vercel.app`
   - Redirect URLs, one per line:
     - `https://getrepset.vercel.app/account`
     - `http://localhost:5173/account`
     - `http://localhost:4173/account`

## 3. Tell the live site about the project

1. Vercel → the **getrepset** project → **Settings → Environment Variables**. Add two, for Production and Preview:
   - `VITE_SUPABASE_URL` = `https://qkbopfbheomwyezhrqld.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = the publishable key. It is in `.env.local` on this computer, and in Supabase under **Project Settings → API Keys** (it starts with `sb_publishable_`). This key is meant to be public.
2. **Deployments → the latest one → ⋯ → Redeploy**. The settings are read when the site is built, so a new deploy is needed.

After that deploy, "Sign in" appears in the sidebar, on the Progress page and on the homepage.

## 4. Check it works

1. Open the live site, choose **Sign in → Continue with Google**, and finish Google's screens.
2. You should land on the Account page showing your email and "Synced just now".
3. Open the site in a second browser (or your phone), sign in with the same Google account, and open Progress. It should show the same tests.
4. Finish a set on one device. Within about ten seconds, and after a reload on the other device, it should appear there.

If Google shows "redirect_uri_mismatch", the redirect URI in step 1.4 doesn't match exactly. If you land back on the Account page with "Sign-in didn't finish", check the Redirect URLs in step 2.3.

## 5. Later: sign-in by emailed code

Supabase's built-in email sender only allows a few emails an hour, so the email option is off until you connect a real email service.

1. Create an account with an email service (for example Resend or Brevo) and verify a sending address.
2. Supabase → **Authentication → Emails → SMTP Settings**: switch on custom SMTP and enter the service's details.
3. Supabase → **Authentication → Emails → Templates**: in both **Magic Link** and **Confirm signup**, replace the link with the code, for example: `Your Repset code is {{ .Token }}`.
4. Supabase → **Authentication → Sign In / Providers → Email**: set **Email OTP Length** to `6`.
5. Vercel → Environment Variables: add `VITE_AUTH_EMAIL` = `1`, then redeploy.

## Things to know

- **The free project pauses** after about a week with too little activity, so the site visits its database every four hours (`api/keep-awake.js`, set in `vercel.json`; past visits are in Vercel → **Observability → Schedules**). That should prevent it, but Supabase promises it only on a paid plan, and it emails you about a week before a pause. If it pauses anyway, signed-in students then see "Couldn't sync" or "Offline" and keep practising from their own browser; they stay signed in, nothing is lost, and it syncs once the project is back. Un-pause it from the Supabase dashboard.
- **Feedback reports** from the site's form land in the `feedback` table: Supabase → **Table Editor → feedback**. Nobody can read them from outside. The database takes at most 8 an hour from one sender, and 100 an hour and 500 a day from everybody, so a robot can't fill it. The form needs two settings in Vercel, `VITE_FEEDBACK_URL` (`https://qkbopfbheomwyezhrqld.supabase.co/rest/v1/feedback`) and `VITE_FEEDBACK_KEY` (the same publishable key as above); they are separate from the account settings, so the form works before sign-in is switched on. While the project is paused, the form says "Couldn't send your message".
- **The Desmos graphing calculator** for Math questions (tests, practice and the daily question) needs one setting in Vercel, `VITE_DESMOS_KEY`: the key from [desmos.com/my-api](https://www.desmos.com/my-api). It is not a secret (it is part of the address the calculator loads from). Without it, or when a student is offline, the site uses its own scientific calculator. The key belongs to a Desmos plan; check that the plan still fits how the site is used.
- **To see the app without accounts on this computer,** rename `.env.local` and restart the dev server.
- **To put back a student's progress from an earlier day:** the database keeps a safety copy for each of the last 7 days an account was saved on, in the `progress_days` table. In Supabase → **SQL Editor**, first list the student's copies (put in the address they sign in with):

  ```sql
  select d.day, d.version, length(d.data::text) as size
  from public.progress_days d join auth.users u on u.id = d.user_id
  where u.email = 'student@example.com' order by d.day desc;
  ```

  Then put one back (change the address and the day):

  ```sql
  update public.progress p
  set data = d.data, version = p.version + 1, updated_at = now()
  from public.progress_days d
  where d.user_id = p.user_id and d.day = '2027-01-01'
    and p.user_id = (select id from auth.users where email = 'student@example.com');
  ```

  The student's browsers take it up at their next sync. Practice from after that day is replaced, except practice a browser hasn't sent yet. A day is a day in UTC. These copies are in the same database, so they are not a backup.
- **To remove a student's account by hand,** Supabase → Authentication → Users → delete. Their saved progress and its safety copies go with it.
- **What is stored** is listed on the site's Privacy page. If you change what sync saves, update that page too.
- **Never share** the Google client secret or Supabase's secret ("service role") key. The app needs neither.
