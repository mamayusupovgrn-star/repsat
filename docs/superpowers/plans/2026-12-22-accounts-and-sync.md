# Accounts and Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student can optionally sign in (Google, or an emailed code) and have their progress follow them between devices, without changing anything for students who never sign in.

**Architecture:** One Postgres row per student in Supabase holds `{ format: 1, keys: {...} }`, the stored strings of six progress keys. A pure merge (`src/sync/merge.ts`) reconciles browser and server per key using a fingerprint of the last synced value; an engine (`src/sync/engine.ts`) runs it against a small `RemoteStore` interface with a version check; a runtime store (`src/sync/runtime.ts`) owns sign-in, triggers and status for React. The Supabase client loads lazily.

**Tech Stack:** React 19, React Router 8, TypeScript, Vite 8, Vitest + jsdom + Testing Library, `@supabase/supabase-js` (new, lazy-loaded), Supabase Postgres with row-level security.

**Spec:** `docs/superpowers/specs/2026-12-22-accounts-and-sync-design.md`

## Global Constraints

- Sign-in is optional. With no `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in the build, no sign-in UI appears anywhere and the app behaves exactly as today. Tests run that way unless a test stubs the config.
- The email option shows only when `VITE_AUTH_EMAIL=1`.
- `@supabase/supabase-js` is the only new dependency, and it is only ever reached through `import()` (never a static import outside `src/sync/client.ts`).
- Synced keys: `RUN_HISTORY_STORAGE_KEY`, `MISTAKES_STORAGE_KEY`, `ACTIVITY_STORAGE_KEY`, `DAILY_STORAGE_KEY`, `PRACTICE_TESTS_STORAGE_KEY` (finished tests only), `TEST_DATE_STORAGE_KEY`. Never synced: `ACTIVE_RUN_STORAGE_KEY`, `THEME_STORAGE_KEY`, an unfinished practice test.
- **Sync never removes a whole key.** Absent or invalid on one side means "no data on that side".
- Exam screens (`/run/`, `/test`, `/daily`, `/practice/topic/`, `/mistakes/review`): sync does not run and never writes the browser's progress while one is open.
- Sync state lives under `repsat:v1:sync` and must NOT be exported from `storage-schema.ts` with a `_STORAGE_KEY` name (the backup test would then demand it be backed up).
- The storage and progress modules keep their behavior. Allowed edits there: exporting `isValidCompletedRunRecord`.
- No secret key in the repo or the browser. `.env.local` is already git-ignored.
- Tests import `describe/expect/it/vi` from "vitest" explicitly. Type check: `npx tsc --noEmit -p .`. Suite: `npx vitest run`.
- Copy: plain words, no claims about user numbers. Follow the existing app classes (`a-card`, `a-btn`, `a-btn-primary`, `a-btn-ghost`, `a-h1`, `a-h2`, `a-sub`, `a-side-link`).
- Commits end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Never commit `.claude/` or `.superpowers/`. Do not push.

## Review Focus

1. A local change made during the network round trip of a sync (student sets a test date while a sync is in flight): it must not be overwritten. Test in Task 4.
2. The server row holds a value that parses but has the wrong shape (newer app, or tampering): it must be ignored, never written locally, never wipe local data. Tests in Tasks 2 and 3.
3. The session expired or the account was deleted on another device: the app goes back to signed-out quietly, keeps local progress, shows no error dialog. Test in Task 5.
4. Two tabs of the same browser sync at once: the version check makes the second one re-merge; the result must be the same as one tab. Test in Task 4 (two engines, one fake remote, one shared localStorage).
5. localStorage is full or blocked when sync writes: the sync reports an error status and does not update fingerprints for keys it failed to write. Test in Task 4.

---

## File Structure

| File | Responsibility |
| --- | --- |
| `supabase/migrations/20261222000000_progress.sql` | Table, row-level security, size limit, `delete_my_account()` |
| `src/sync/config.ts` | Reads the three `VITE_` settings |
| `src/sync/keys.ts` | The synced keys, per-key validators, the practice-tests projection |
| `src/sync/merge.ts` | Pure: per-key rules and the three-case reconcile |
| `src/sync/state.ts` | The `repsat:v1:sync` record and fingerprints |
| `src/sync/engine.ts` | `syncOnce` against a `RemoteStore`, version retry |
| `src/sync/client.ts` | Lazy Supabase client and `RemoteStore` implementation |
| `src/sync/runtime.ts` | Store for React: sign-in, questions, triggers, status, forced keys |
| `src/sync/useSync.ts` | `useSyncExternalStore` hook over the runtime |
| `src/pages/AccountPage.tsx` | `/account` |
| `src/components/sync/SyncNudge.tsx` | The one-line "Sign in to keep this…" |
| `docs/accounts-setup.md` | The owner's setup steps |

---

### Task 1: Server

**Files:**
- Create: `supabase/migrations/20261222000000_progress.sql`

**Interfaces:**
- Produces: table `public.progress(user_id uuid pk, data jsonb, version integer, updated_at timestamptz)`; function `public.delete_my_account()`; the project URL and publishable key for `.env.local`.

- [ ] **Step 1: Create the project.** Supabase MCP: `get_cost` → `confirm_cost` → `create_project` name `repset`, region `eu-central-1`, in the owner's existing organization. Wait until status is `ACTIVE_HEALTHY`.

- [ ] **Step 2: Write the migration**

```sql
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  constraint progress_data_size check (octet_length(data::text) <= 1048576)
);

alter table public.progress enable row level security;

create policy "own row: read" on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own row: create" on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "own row: change" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;

create function public.delete_my_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
```

- [ ] **Step 3: Apply it** with `apply_migration`, then run `get_advisors` (security). Expected: no error-level finding about `public.progress` or `delete_my_account`.

- [ ] **Step 4: Prove the rules with SQL** (`execute_sql`, each in one transaction that rolls back). Insert two rows into `auth.users` with fixed uuids A and B, then with `set local role authenticated; set local request.jwt.claims = '{"sub":"<A>","role":"authenticated"}'`:
  - insert a row for A → 1 row; `select count(*) from public.progress` → 1
  - insert a row with `user_id = B` → fails with a row-level security error
  - as B: `select count(*)` → 0; `update public.progress set version = 9 where user_id = '<A>'` → 0 rows
  - as A: insert `data` of 1.1 MB → fails on `progress_data_size`
  - as A: `select public.delete_my_account()` → A gone from `auth.users`, A's row gone, B untouched
  - `set local role anon; select count(*) from public.progress` → permission denied

  Expected: every line as stated. Record the outputs in the ledger.

- [ ] **Step 5: Local settings.** Write `.env.local` with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (from `get_project_url`, `get_publishable_keys`) and `VITE_AUTH_EMAIL=1`. Confirm `git status` does not list it.

- [ ] **Step 6: Commit** the migration file.

---

### Task 2: Synced keys and their checks

**Files:**
- Create: `src/sync/keys.ts`
- Modify: `src/storage/storage-service.ts` (export `isValidCompletedRunRecord`)
- Test: `tests/sync-keys.test.ts`

**Interfaces:**
- Produces:
  - `SYNC_KEYS: readonly SyncKey[]` (the six storage-key strings, in the order of Global Constraints); `type SyncKey = (typeof SYNC_KEYS)[number]`; `type Bundle = Partial<Record<SyncKey, string>>`
  - `isValidValue(key: SyncKey, value: string): boolean`
  - `toSynced(key: SyncKey, stored: string | null): string | null` — the value to compare and upload; `null` when absent or invalid. For `PRACTICE_TESTS_STORAGE_KEY`: the JSON of only the tests with a numeric `completedAtEpochMs`, or `null` when there are none. Other keys: the stored string unchanged.
  - `toStored(key: SyncKey, synced: string | null, currentStored: string | null): string | null` — what to write back. For practice tests: the device's own unfinished test (first one without `completedAtEpochMs` in `currentStored`) in front of the synced list. Other keys: `synced`.
  - `readLocalBundle(): Bundle` — `toSynced` over `localStorage` for every key.

- [ ] **Step 1: Write the failing tests** (`tests/sync-keys.test.ts`)

```ts
it("accepts what the app stores", () => {
  expect(isValidValue(TEST_DATE_STORAGE_KEY, "2027-03-13")).toBe(true);
  expect(isValidValue(ACTIVITY_STORAGE_KEY, '{"2026-12-20":3}')).toBe(true);
  expect(isValidValue(RUN_HISTORY_STORAGE_KEY, JSON.stringify([validRun("r1", 1000)]))).toBe(true);
  expect(isValidValue(PRACTICE_TESTS_STORAGE_KEY, "[]")).toBe(true);
});
it("rejects values a loader would wipe or misread", () => {
  expect(isValidValue(TEST_DATE_STORAGE_KEY, '"2027-03-13"')).toBe(false);
  expect(isValidValue(TEST_DATE_STORAGE_KEY, "soon")).toBe(false);
  expect(isValidValue(RUN_HISTORY_STORAGE_KEY, '[{"runId":"x"}]')).toBe(false); // one bad record fails the list
  expect(isValidValue(RUN_HISTORY_STORAGE_KEY, "{}")).toBe(false);
  expect(isValidValue(MISTAKES_STORAGE_KEY, "[]")).toBe(false);
  expect(isValidValue(ACTIVITY_STORAGE_KEY, "not json")).toBe(false);
  expect(isValidValue(PRACTICE_TESTS_STORAGE_KEY, '{"id":"t"}')).toBe(false);
});
it("keeps an unfinished practice test on its device", () => {
  const open = { id: "open", sections: ["rw"], timingMode: "timed", startedAtEpochMs: 5, modules: {} };
  const done = { ...open, id: "done", completedAtEpochMs: 9 };
  const stored = JSON.stringify([open, done]);
  expect(JSON.parse(toSynced(PRACTICE_TESTS_STORAGE_KEY, stored)!)).toEqual([done]);
  expect(toSynced(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify([open]))).toBeNull();
  const other = { ...done, id: "other" };
  expect(JSON.parse(toStored(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify([other]), stored)!)).toEqual([open, other]);
});
it("reads only valid local values", () => {
  localStorage.setItem(TEST_DATE_STORAGE_KEY, "2027-03-13");
  localStorage.setItem(MISTAKES_STORAGE_KEY, "broken");
  localStorage.setItem(THEME_STORAGE_KEY, "dark");
  expect(readLocalBundle()).toEqual({ [TEST_DATE_STORAGE_KEY]: "2027-03-13" });
});
```

`validRun(id, completedAt)` is a test helper returning a full `CompletedRunRecord` (copy the shape from `tests/storage-service.test.ts`); put it in `tests/sync-helpers.ts` for Tasks 3 and 4.

- [ ] **Step 2: Run** `npx vitest run tests/sync-keys.test.ts`. Expected: FAIL, cannot resolve `../src/sync/keys`.

- [ ] **Step 3: Implement `src/sync/keys.ts`.** Validators: history = array whose every item passes `isValidCompletedRunRecord`; mistakes, activity, daily = JSON that parses to a plain non-array object; practice tests = JSON array; test date = `/^\d{4}-\d{2}-\d{2}$/`.

- [ ] **Step 4: Run** the same command. Expected: PASS (4 tests). Then `npx tsc --noEmit -p .` → no output.

- [ ] **Step 5: Commit.**

---

### Task 3: Merge

**Files:**
- Create: `src/sync/merge.ts`
- Test: `tests/sync-merge.test.ts`

**Interfaces:**
- Consumes: `SyncKey`, `Bundle`, `SYNC_KEYS`, `isValidValue` (Task 2).
- Produces:
  - `fingerprint(value: string | null): string` — a short stable string; `fingerprint(null)` is `""`.
  - `combine(key: SyncKey, local: string, remote: string): string` — the "both changed" rule; both inputs valid.
  - `reconcile(input: { local: Bundle; remote: Bundle; base: Partial<Record<SyncKey, string>>; forced: readonly SyncKey[] }): Bundle` — the merged bundle. Invalid remote values are treated as absent before anything else.

Rules, from the spec (this table is the whole algorithm for `combine`):

| Key | `combine` |
| --- | --- |
| history | union by `runId` (local wins a tie), sort by `completedAtEpochMs` descending, first `MAX_SAVED_RUNS` |
| practice tests | union by `id` (local wins a tie), sort by `completedAtEpochMs` descending, first 20 |
| mistakes | union by question id; on both: lower `box`, then earlier `dueOn`; earlier `addedOn` |
| activity | per day, the larger count |
| daily | union by day; on both: remote |
| test date | local |

`reconcile` per key, with `L`, `R` the two values (absent = `undefined`) and `B = base[key]`:
1. key in `forced` → `L` (may be absent: then the key is omitted… except history, see step 3 test: a forced absent history is written as `"[]"`).
2. `L` absent → `R`. `R` absent → `L`.
3. `fingerprint(L) === B` → `R`. `fingerprint(R) === B` → `L`. Otherwise `combine`.

- [ ] **Step 1: Write the failing tests** (`tests/sync-merge.test.ts`)

```ts
const H = RUN_HISTORY_STORAGE_KEY, A = ACTIVITY_STORAGE_KEY, M = MISTAKES_STORAGE_KEY, D = DAILY_STORAGE_KEY, T = TEST_DATE_STORAGE_KEY, P = PRACTICE_TESTS_STORAGE_KEY;
const runs = (...ids: [string, number][]) => JSON.stringify(ids.map(([id, at]) => validRun(id, at)));

it("takes the server's value when the device has not changed", () => {
  const old = '{"2026-12-20":3}', next = '{"2026-12-20":3,"2026-12-21":5}';
  expect(reconcile({ local: { [A]: old }, remote: { [A]: next }, base: { [A]: fingerprint(old) }, forced: [] })[A]).toBe(next);
});
it("keeps the device's value when the server has not changed", () => {
  const old = "2027-03-13", next = "2027-05-01";
  expect(reconcile({ local: { [T]: next }, remote: { [T]: old }, base: { [T]: fingerprint(old) }, forced: [] })[T]).toBe(next);
});
it("never removes a key because one side has nothing", () => {
  const value = runs(["r1", 10]);
  const base = { [H]: fingerprint(value) };
  expect(reconcile({ local: {}, remote: { [H]: value }, base, forced: [] })[H]).toBe(value);
  expect(reconcile({ local: { [H]: value }, remote: {}, base, forced: [] })[H]).toBe(value);
});
it("ignores a server value with the wrong shape", () => {
  const value = runs(["r1", 10]);
  const out = reconcile({ local: { [H]: value }, remote: { [H]: '[{"runId":"x"}]', [T]: "soon" }, base: {}, forced: [] });
  expect(out[H]).toBe(value);
  expect(out[T]).toBeUndefined();
});
it("keeps every set from both devices, newest first, up to 50", () => {
  const out = JSON.parse(reconcile({ local: { [H]: runs(["a", 30], ["b", 10]) }, remote: { [H]: runs(["c", 20], ["b", 10]) }, base: {}, forced: [] })[H]!);
  expect(out.map((r: { runId: string }) => r.runId)).toEqual(["a", "c", "b"]);
  const many = (p: string) => runs(...Array.from({ length: 40 }, (_, i) => [`${p}${i}`, i] as [string, number]));
  expect(JSON.parse(reconcile({ local: { [H]: many("l") }, remote: { [H]: many("r") }, base: {}, forced: [] })[H]!)).toHaveLength(50);
});
it("merges mistakes toward the earlier review", () => {
  const local = { q1: { box: 2, dueOn: "2026-12-25", addedOn: "2026-12-10" }, q2: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-20" } };
  const remote = { q1: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-12" }, q3: { box: 3, dueOn: "2026-12-30", addedOn: "2026-12-01" } };
  expect(JSON.parse(reconcile({ local: { [M]: JSON.stringify(local) }, remote: { [M]: JSON.stringify(remote) }, base: {}, forced: [] })[M]!)).toEqual({
    q1: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-10" }, q2: local.q2, q3: remote.q3,
  });
});
it("takes the larger count per day, the server's daily answer, and the device's test date", () => {
  const out = reconcile({
    local: { [A]: '{"2026-12-20":3,"2026-12-21":2}', [D]: '{"2026-12-20":{"questionId":"L","answer":"A","correct":true}}', [T]: "2027-05-01" },
    remote: { [A]: '{"2026-12-20":7}', [D]: '{"2026-12-20":{"questionId":"R","answer":"B","correct":false}}', [T]: "2027-03-13" },
    base: {}, forced: [],
  });
  expect(JSON.parse(out[A]!)).toEqual({ "2026-12-20": 7, "2026-12-21": 2 });
  expect(JSON.parse(out[D]!)["2026-12-20"].questionId).toBe("R");
  expect(out[T]).toBe("2027-05-01");
});
it("keeps finished practice tests from both", () => {
  const t = (id: string, at: number) => ({ id, sections: ["rw"], timingMode: "timed", startedAtEpochMs: at - 1, modules: {}, completedAtEpochMs: at });
  const out = JSON.parse(reconcile({ local: { [P]: JSON.stringify([t("a", 30)]) }, remote: { [P]: JSON.stringify([t("b", 40)]) }, base: {}, forced: [] })[P]!);
  expect(out.map((x: { id: string }) => x.id)).toEqual(["b", "a"]);
});
it("forces the device's value, and a forced empty history is an empty list", () => {
  const server = runs(["r1", 10]);
  expect(reconcile({ local: {}, remote: { [H]: server }, base: {}, forced: [H] })[H]).toBe("[]");
  expect(reconcile({ local: { [T]: "2027-05-01" }, remote: { [T]: "2027-03-13" }, base: {}, forced: [T] })[T]).toBe("2027-05-01");
});
it("is stable: merging a result with itself changes nothing", () => {
  const once = reconcile({ local: { [H]: runs(["a", 30]) }, remote: { [H]: runs(["c", 20]) }, base: {}, forced: [] });
  expect(reconcile({ local: once, remote: once, base: {}, forced: [] })).toEqual(once);
});
```

- [ ] **Step 2: Run** `npx vitest run tests/sync-merge.test.ts`. Expected: FAIL, cannot resolve `../src/sync/merge`.
- [ ] **Step 3: Implement `src/sync/merge.ts`** from the two rule lists above. A forced key that is absent locally becomes the key's empty value (`"[]"` for history and practice tests, `"{}"` for mistakes, activity, daily; test date stays absent).
- [ ] **Step 4: Run** the same command. Expected: PASS (10 tests). `npx tsc --noEmit -p .` → no output.
- [ ] **Step 5: Commit.**

---

### Task 4: Sync state and engine

**Files:**
- Create: `src/sync/state.ts`, `src/sync/engine.ts`
- Test: `tests/sync-engine.test.ts`

**Interfaces:**
- Consumes: Tasks 2 and 3.
- Produces (`state.ts`):
  - `interface SyncState { userId: string | null; signedIn: boolean; base: Partial<Record<SyncKey, string>>; version: number | null; forced: SyncKey[]; lastSyncedAt: number | null }`
  - `loadSyncState(): SyncState` (defaults when missing or broken), `saveSyncState(state: SyncState): void`, `clearSyncState(): void`. Key: `repsat:v1:sync`.
  - `hasLocalChanges(state: SyncState): boolean` — any key whose `fingerprint(toSynced(...))` differs from `base`, or a non-empty `forced`.
  - `clearLocalProgress(): void` — removes the six synced keys and `ACTIVE_RUN_STORAGE_KEY` (the unfinished practice test goes with its key).
- Produces (`engine.ts`):
  - `interface RemoteDoc { format: number; keys: Bundle }`
  - `interface RemoteStore { load(): Promise<{ doc: RemoteDoc; version: number } | null>; save(doc: RemoteDoc, expectedVersion: number | null): Promise<boolean> }` — `save` returns `false` when another device saved first. Both throw on network or auth failure.
  - `const FORMAT = 1`
  - `type SyncOutcome = { kind: "synced"; wroteLocal: boolean } | { kind: "outdated" } | { kind: "busy" } | { kind: "error"; error: unknown }`
  - `syncOnce(remote: RemoteStore, options: { canWriteLocal(): boolean; now(): number }): Promise<SyncOutcome>`

`syncOnce`, in order: load state → read local bundle → `remote.load()` → if `doc.format > FORMAT` return `outdated` → `reconcile` → if merged differs from the remote keys, `remote.save({ format: FORMAT, keys: merged }, version)`; on `false`, start again from `remote.load()` (at most 3 attempts, then `error`) → if `canWriteLocal()` is false return `busy` without touching local or state → for each key whose merged value differs from the local one: re-read the stored value, and only if `toSynced` of it still equals what was read at the start, write `toStored(...)` (a write that throws makes the outcome `error`, after the remaining steps) → re-load the state (another tab may have saved it) and set `base[key] = fingerprint(merged[key])` for every key whose local synced value now equals the merged one, leaving the others as they were → clear `forced`, set `version`, `lastSyncedAt = now()`, save → `synced`.

- [ ] **Step 1: Write the failing tests** (`tests/sync-engine.test.ts`). A `fakeRemote()` helper holds `{ doc, version } | null`, implements the interface with the version check, counts calls, and exposes `beforeSave?: () => void` (runs once, at the start of the next `save`) to stage races. Each test starts with `saveSyncState({ ...defaults, userId: "u1", signedIn: true })`.

```ts
it("uploads this browser's progress to a new account", async () => {
  localStorage.setItem(T, "2027-03-13");
  const remote = fakeRemote();
  expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: false });
  expect(remote.row).toEqual({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
  expect(loadSyncState().base[T]).toBe(fingerprint("2027-03-13"));
  expect(hasLocalChanges(loadSyncState())).toBe(false);
});
it("downloads the account's progress to an empty browser", async () => {
  const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13", [H]: runs(["r1", 10]) } }, version: 4 });
  expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: true });
  expect(localStorage.getItem(T)).toBe("2027-03-13");
  expect(remote.saves).toBe(0); // nothing new to upload
  expect(loadSyncState().version).toBe(4);
});
it("re-merges when another device saved first", async () => {
  localStorage.setItem(H, runs(["mine", 30]));
  const remote = fakeRemote({ doc: { format: 1, keys: {} }, version: 1 });
  remote.beforeSave = () => { remote.row = { doc: { format: 1, keys: { [H]: runs(["theirs", 20]) } }, version: 2 }; };
  expect((await syncOnce(remote, opts)).kind).toBe("synced");
  expect(JSON.parse(remote.row!.doc.keys[H]!).map((r: { runId: string }) => r.runId)).toEqual(["mine", "theirs"]);
  expect(JSON.parse(localStorage.getItem(H)!)).toHaveLength(2);
});
it("does not overwrite a change made during the round trip", async () => {
  localStorage.setItem(T, "2027-03-13");
  const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-05-01" } }, version: 1 });
  saveSyncState({ ...loadSyncState(), base: { [T]: fingerprint("2027-03-13") } });
  remote.afterLoad = () => localStorage.setItem(T, "2027-08-22"); // the student picks a date mid-sync
  await syncOnce(remote, opts);
  expect(localStorage.getItem(T)).toBe("2027-08-22");
  expect(hasLocalChanges(loadSyncState())).toBe(true); // goes up at the next sync
});
it("touches nothing local while an exam screen is open", async () => {
  const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
  expect(await syncOnce(remote, { ...opts, canWriteLocal: () => false })).toEqual({ kind: "busy" });
  expect(localStorage.getItem(T)).toBeNull();
  expect(loadSyncState().version).toBeNull();
});
it("stops for a newer format and writes nothing", async () => {
  localStorage.setItem(T, "2027-03-13");
  const remote = fakeRemote({ doc: { format: 2, keys: {} }, version: 1 });
  expect(await syncOnce(remote, opts)).toEqual({ kind: "outdated" });
  expect(remote.saves).toBe(0);
});
it("reports a network failure and keeps local progress", async () => {
  localStorage.setItem(T, "2027-03-13");
  const remote = fakeRemote(); remote.load = () => Promise.reject(new Error("offline"));
  expect((await syncOnce(remote, opts)).kind).toBe("error");
  expect(localStorage.getItem(T)).toBe("2027-03-13");
});
it("clears history on the account when forced", async () => {
  saveSyncState({ ...loadSyncState(), forced: [H] });
  const remote = fakeRemote({ doc: { format: 1, keys: { [H]: runs(["r1", 10]) } }, version: 1 });
  await syncOnce(remote, opts);
  expect(remote.row!.doc.keys[H]).toBe("[]");
  expect(loadSyncState().forced).toEqual([]);
});
it("keeps the unfinished practice test and uploads only finished ones", async () => {
  const open = { id: "open", sections: ["rw"], timingMode: "timed", startedAtEpochMs: 5, modules: {} };
  localStorage.setItem(P, JSON.stringify([open]));
  const done = { ...open, id: "done", completedAtEpochMs: 9 };
  const remote = fakeRemote({ doc: { format: 1, keys: { [P]: JSON.stringify([done]) } }, version: 1 });
  await syncOnce(remote, opts);
  expect(JSON.parse(localStorage.getItem(P)!).map((t: { id: string }) => t.id)).toEqual(["open", "done"]);
  expect(remote.saves).toBe(0);
});
it("two tabs syncing at once end with the same result as one", async () => {
  localStorage.setItem(H, runs(["mine", 30]));
  const remote = fakeRemote({ doc: { format: 1, keys: { [H]: runs(["theirs", 20]) } }, version: 1 });
  await Promise.all([syncOnce(remote, opts), syncOnce(remote, opts)]);
  expect(JSON.parse(remote.row!.doc.keys[H]!)).toHaveLength(2);
  expect(JSON.parse(localStorage.getItem(H)!)).toHaveLength(2);
  expect(hasLocalChanges(loadSyncState())).toBe(false);
});
it("does not record a key it could not write", async () => {
  const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
  const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation((key) => { if (key === T) throw new Error("full"); });
  const outcome = await syncOnce(remote, opts);
  spy.mockRestore();
  expect(outcome.kind).toBe("error");
  expect(loadSyncState().base[T]).toBeUndefined();
});
it("clearLocalProgress removes progress and the half-finished set, and leaves the theme", () => {
  [H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].forEach((k) => localStorage.setItem(k, "x"));
  localStorage.setItem(THEME_STORAGE_KEY, "dark");
  clearLocalProgress();
  expect([H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].map((k) => localStorage.getItem(k))).toEqual(Array(7).fill(null));
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
});
```

(`fakeRemote` also exposes `afterLoad?: () => void`, run once after the next `load`. In the storage-failure test the state write must still succeed: the mock throws only for key `T`.)

- [ ] **Step 2: Run** `npx vitest run tests/sync-engine.test.ts`. Expected: FAIL, cannot resolve `../src/sync/engine`.
- [ ] **Step 3: Implement `state.ts` and `engine.ts`** as specified above.
- [ ] **Step 4: Run** the same command. Expected: PASS (12 tests). `npx tsc --noEmit -p .` → no output.
- [ ] **Step 5: Commit.**

---

### Task 5: Client and runtime

**Files:**
- Create: `src/sync/config.ts`, `src/sync/client.ts`, `src/sync/runtime.ts`, `src/sync/useSync.ts`
- Modify: `package.json` (add `@supabase/supabase-js`), `src/vite-env.d.ts` (type the three settings)
- Test: `tests/sync-runtime.test.ts`

**Interfaces:**
- Consumes: Task 4.
- Produces (`config.ts`): `SUPABASE_URL: string`, `SUPABASE_KEY: string`, `SYNC_CONFIGURED: boolean` (both set), `EMAIL_SIGN_IN: boolean` (`VITE_AUTH_EMAIL === "1"`).
- Produces (`client.ts`), the only file that imports `@supabase/supabase-js`, itself only imported through `import("./client")`:
  - `interface Backend { getUser(): Promise<{ id: string; email: string } | null>; signInWithGoogle(redirectTo: string): Promise<void>; sendEmailCode(email: string): Promise<void>; verifyEmailCode(email: string, code: string): Promise<void>; signOut(): Promise<void>; deleteAccount(): Promise<void>; remote(userId: string): RemoteStore }`
  - `createBackend(): Backend` — `signInWithOtp({ email, options: { shouldCreateUser: true } })`, `verifyOtp({ email, token, type: "email" })`, `signInWithOAuth({ provider: "google", options: { redirectTo } })`, `rpc("delete_my_account")`. `remote.load` selects `data, version` for the user (`maybeSingle`); `remote.save` with `expectedVersion === null` inserts `version: 1` (unique-violation → `false`), otherwise updates `data, version: expected + 1, updated_at: now` `where version = expected` and returns whether a row came back.
- Produces (`runtime.ts`):
  - `type Question = "is-it-yours" | "replace" | null`
  - `interface SyncSnapshot { configured: boolean; signedIn: boolean; email: string | null; status: "off" | "idle" | "syncing" | "offline" | "error" | "outdated"; lastSyncedAt: number | null; question: Question; progressVersion: number }`
  - `subscribe(listener: () => void): () => void`, `getSnapshot(): SyncSnapshot`
  - `start(options?: { force?: boolean }): Promise<void>` — loads the backend only if `force` or `loadSyncState().signedIn`; resolves the user; decides the question; attaches triggers once.
  - `setPath(pathname: string): void` — the app reports its route; leaving an exam path triggers a sync.
  - `signInWithGoogle(): Promise<void>`, `sendEmailCode(email: string): Promise<void>`, `verifyEmailCode(email: string, code: string): Promise<void>`
  - `answerQuestion(answer: "merge" | "replace" | "cancel"): Promise<void>`
  - `syncNow(): Promise<void>`, `forceKeys(keys: readonly SyncKey[]): void` (no-op when signed out; otherwise records them and syncs)
  - `signOut(keepProgress: boolean): Promise<void>`, `deleteAccount(): Promise<void>`
  - `decideQuestion(state: SyncState, userId: string, localHasProgress: boolean, remoteHasProgress: boolean): Question` (exported for its test)
  - `__setBackendForTests(backend: Backend | null): void`
- Produces (`useSync.ts`): `useSync(): SyncSnapshot`.

Behavior the tests pin:
- `decideQuestion`: same `userId` → `null`; a different remembered `userId` → `"replace"`; no remembered user → `"is-it-yours"` only when both sides have progress, else `null`.
- While a question is open, nothing syncs. `merge` remembers the user and syncs. `replace` runs `clearLocalProgress()`, remembers the user with an empty base, syncs. `cancel` signs out.
- `getUser()` returning `null` on `start` (expired session, deleted account): `signedIn` false in state and snapshot, local progress untouched, status `"off"`, no throw.
- Triggers: `visibilitychange` to visible, `online`, a 10-second interval that syncs only when `hasLocalChanges`, and leaving an exam path. Never on an exam path; `canWriteLocal` is "not on an exam path".
- A sync that wrote local progress bumps `progressVersion`.
- Status: `offline` when `navigator.onLine` is false or the engine's error is a network failure; `error` otherwise; `outdated` from the engine.
- `signOut(false)` syncs first when possible, then `clearLocalProgress()` and `clearSyncState()`. `signOut(true)` keeps progress and `userId`, sets `signedIn: false`.
- `deleteAccount()` calls the backend, then signs out locally with `userId: null` and progress kept.

- [ ] **Step 1: Install** `npm install @supabase/supabase-js`. Expected: `package.json` gains one dependency.

- [ ] **Step 2: Write the failing tests** (`tests/sync-runtime.test.ts`) with a `fakeBackend()` (in-memory user, the Task 4 `fakeRemote`, call log). Use `vi.resetModules()` + dynamic `import("../src/sync/runtime")` per test so the singleton starts clean, and `vi.stubEnv` for the settings.

```ts
it("is off, and loads nothing, when the build has no Supabase settings", async () => { /* snapshot.configured false; start() resolves; backend factory never called */ });
it("does not load the backend for a browser that never signed in", async () => { /* configured, state.signedIn false → start() leaves status "off", factory not called */ });
it("decides which question to ask", () => {
  expect(decideQuestion(state({ userId: "u1" }), "u1", true, true)).toBeNull();
  expect(decideQuestion(state({ userId: "u1" }), "u2", false, false)).toBe("replace");
  expect(decideQuestion(state({ userId: null }), "u2", true, true)).toBe("is-it-yours");
  expect(decideQuestion(state({ userId: null }), "u2", true, false)).toBeNull();
  expect(decideQuestion(state({ userId: null }), "u2", false, true)).toBeNull();
});
it("asks before mixing existing practice into an account that has progress, and merges on yes", async () => { /* local T + remote H → question "is-it-yours", remote.saves 0; answerQuestion("merge") → both present on both sides */ });
it("replaces this browser's progress on 'It's not mine'", async () => { /* local H(mine) + ACTIVE_RUN set; answer "replace" → local H equals remote's, ACTIVE_RUN null, remote unchanged */ });
it("never merges two accounts", async () => { /* state.userId u1, backend user u2 → "replace"; "cancel" → backend.signOut called, local untouched */ });
it("goes quietly back to signed-out when the session is gone", async () => { /* state.signedIn true, backend.getUser → null; start() → snapshot.signedIn false, status "off", local progress intact */ });
it("waits on exam screens and syncs on leaving", async () => { /* setPath("/run/rw"); syncNow() → remote.loads 0; setPath("/progress") → eventually remote.loads 1 */ });
it("bumps progressVersion only when a sync changed local progress", async () => { /* download case +1; no-op sync +0 */ });
it("signing out can keep or remove this browser's progress", async () => { /* keep: H stays, state.userId kept, signedIn false. remove: H null, state cleared, and the last change reached the remote first */ });
it("deleting the account keeps local progress and forgets the account", async () => { /* backend.deleteAccount called; state.userId null; H stays */ });
it("forceKeys is a no-op when signed out", async () => { /* state.forced stays [] */ });
```

Each comment is the test's assertions; write them out in full against the interfaces above.

- [ ] **Step 3: Run** `npx vitest run tests/sync-runtime.test.ts`. Expected: FAIL, cannot resolve `../src/sync/runtime`.
- [ ] **Step 4: Implement** the four files.
- [ ] **Step 5: Run** the same command. Expected: PASS (12 tests). `npx tsc --noEmit -p .` → no output.
- [ ] **Step 6: Check the bundle split.** `npm run build`, then confirm the Supabase code is in its own chunk: `grep -l "supabase" dist/assets/*.js` lists a chunk that is neither the entry (`index-*.js`) nor the `App-*.js` chunk. Remove `dist` afterwards.
- [ ] **Step 7: Commit.**

---

### Task 6: Account page and entry points

**Files:**
- Create: `src/pages/AccountPage.tsx`, `src/components/sync/SyncNudge.tsx`
- Modify: `src/App.tsx` (route `/account` inside `AppShell`; `start()` once; `setPath` on route change; `key={progressVersion}` on `<Routes>`), `src/components/app/AppShell.tsx` (foot link), `src/components/progress/BackupCard.tsx`, `src/pages/ProgressPage.tsx`, `src/components/summary/ModuleSummaryScreen.tsx` (render `<SyncNudge />` under the score card), `src/pages/HomePage.tsx` (nav link), `src/components/exam/ConfirmDialog.tsx` (optional `extra?: ReactNode` rendered between body and buttons), `src/styles/app.css`
- Test: `tests/account-page.test.tsx`, additions to `tests/backup-card.test.tsx`, `tests/progress-page.test.tsx`, `tests/home-page.test.tsx`

**Interfaces:**
- Consumes: `useSync`, the runtime actions, `SYNC_CONFIGURED`, `EMAIL_SIGN_IN`, `createBackup` (for "Download a backup first").

Exact copy:
- Signed out, `/account`: h1 "Sign in"; lede "Keep your progress on every device. Practice works the same without an account."; buttons "Continue with Google" and, when email is on, a field labelled "Email" with "Email me a code", then a field labelled "6-digit code" with "Sign in"; note "By signing in you agree to the Terms and Privacy pages." (both linked). Not configured: h1 "Accounts aren't set up yet" and a link back to `/app`.
- Signed in: h1 "Account"; the email; status line: "Synced just now" / "Synced N minutes ago" / "Syncing…" / "Offline: will sync when you're back online" / "Couldn't sync. It will try again." / "Update Repset to keep syncing"; buttons "Sync now", "Sign out", "Delete my account".
- Question `is-it-yours`: title "This browser already has practice on it. Is it yours?"; body "Add it to your account, or leave it out and use only what your account already has."; buttons "Add it to my account" / "It's not mine".
- Question `replace`: title "This browser has progress from another account"; body "Replace it with yours? The two are never mixed."; buttons "Replace it with mine" / "Cancel".
- Sign out dialog: title "Sign out"; body "Keep your progress on this browser, or remove it? Your account keeps its copy either way."; buttons "Keep it here" / "Remove from this browser". If `status` is not `idle`, the body starts with "Your latest practice hasn't synced yet. ".
- Delete dialog: title "Delete your account?"; body "This erases your account and everything saved on the server. Progress in this browser stays. This can't be undone."; confirm "Delete account" (destructive).
- "It's not mine", "Replace it with mine", "Remove from this browser": each dialog carries `extra` = a button "Download a backup first".
- Sidebar foot: "Sign in" (signed out) / "Account" (signed in), linking to `/account`; absent when not configured.
- BackupCard, configured and signed out: sub text "Your progress lives only in this browser. Sign in to keep it on every device, or save a backup file." plus a "Sign in" link. Signed in: "Your progress is saved to your account." + the status line + an "Account" link; Restore dialog body becomes "Everything in your account, on every device, will be replaced by the backup…"; after `restoreBackup`, call `forceKeys(SYNC_KEYS)` before the reload. Not configured: unchanged.
- ProgressPage Clear History: signed in, the dialog body is "This will permanently remove your saved practice history from your account and every device."; on confirm also `forceKeys([RUN_HISTORY_STORAGE_KEY])`.
- SyncNudge: "Sign in to keep this on all your devices" linking to `/account`; renders nothing when not configured or signed in.
- Homepage nav: a "Sign in" link to `/account` before "Open the app"; absent when not configured.

- [ ] **Step 1: Write the failing tests.** Mock `../src/sync/runtime` with `vi.mock` (a controllable snapshot and spies) and `../src/sync/config` where a test needs it configured.
  - `account-page`: not configured → "Accounts aren't set up yet"; signed out → "Continue with Google" calls `signInWithGoogle`; email off → no "Email" field; email on → entering `a@b.co` and clicking "Email me a code" calls `sendEmailCode("a@b.co")`, then code `123456` + "Sign in" calls `verifyEmailCode("a@b.co", "123456")`; a rejected action shows its message in a `role="alert"`; signed in → email and "Synced just now" shown; each question renders its title and both buttons call `answerQuestion` with `merge` / `replace` / `cancel`; "Remove from this browser" calls `signOut(false)`, "Keep it here" calls `signOut(true)`; "Delete account" calls `deleteAccount`; "Download a backup first" triggers a download (spy on `URL.createObjectURL`).
  - `backup-card`: signed in → restore confirm calls `forceKeys` with all six keys before `reload`; not configured → the existing two tests still pass unchanged.
  - `progress-page`: signed in → Clear History confirm calls `forceKeys([RUN_HISTORY_STORAGE_KEY])` and the dialog says "your account and every device".
  - `home-page`: not configured → no "Sign in" link (also keeps the prerender test honest).
  - App: with the snapshot's `progressVersion` bumped, a page re-reads storage (render `/progress`, write a run to localStorage, bump, expect the run's title on screen).
- [ ] **Step 2: Run** `npx vitest run tests/account-page.test.tsx tests/backup-card.test.tsx tests/progress-page.test.tsx tests/home-page.test.tsx`. Expected: the new tests FAIL (missing module / missing text), the old ones pass.
- [ ] **Step 3: Implement.** `App` calls `start()` in an effect (never during render, so the prerender stays pure) and `setPath(pathname)` on every location change. Reuse `ConfirmDialog`; no new dialog component.
- [ ] **Step 4: Run** `npx vitest run` and `npx tsc --noEmit -p .`. Expected: all tests pass, no type errors.
- [ ] **Step 5: Commit.**

---

### Task 7: Privacy, Terms, setup guide

**Files:**
- Modify: `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`
- Create: `docs/accounts-setup.md`
- Test: `tests/public-pages.test.tsx`

- [ ] **Step 1: Check what Supabase stores** for a Google sign-in and for sessions, from Supabase's own documentation (`search_docs`: auth.users / auth.identities / auth.sessions columns). Write the confirmed list into the ledger. The Privacy text below is corrected to match before it ships.

- [ ] **Step 2: Write the failing tests** in `tests/public-pages.test.tsx`: the Privacy page no longer contains "No account, no user database"; it contains "Accounts are optional", "email address", "IP address", "Delete my account"; the Terms page contains "13".

- [ ] **Step 3: Run** `npx vitest run tests/public-pages.test.tsx`. Expected: the new assertions FAIL.

- [ ] **Step 4: Rewrite the Privacy page** (meta description too): "Repset works without an account, and then your practice stays in this browser. Accounts are optional." Then a section "If you sign in" listing: your email address; your progress (finished sets and practice tests, your mistakes list, the days you practised, your daily-question answers, your test date); with Google sign-in, the name and profile-picture address Google sends, which Repset doesn't show or use; sign-in records kept by Supabase, including IP address and browser. Then: who holds it (Supabase stores it; Google only if you choose Google sign-in); no ads, no selling, no tracking of answers for anyone else; how to remove it ("Account → Delete my account erases your account and everything saved on the server"). Keep the existing Netlify hosting paragraph. **Terms:** add "Accounts are for students aged 13 and over." and change the sentence about losing data when switching devices to say it applies when not signed in.

- [ ] **Step 5: Write `docs/accounts-setup.md`** for the owner, plain steps with the exact values: (1) Supabase → Authentication → URL Configuration: Site URL = the live site address; Redirect URLs = `<site>/account`, `http://localhost:5173/account`, `http://localhost:4173/account`. (2) Google Cloud console: create an OAuth client (Web), authorised redirect URI = `https://<project-ref>.supabase.co/auth/v1/callback`; paste Client ID and secret into Supabase → Authentication → Providers → Google. (3) Netlify → Site configuration → Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, then redeploy. (4) Later, for email codes: connect an email service under Supabase → Authentication → SMTP, change the Magic Link email template to show `{{ .Token }}`, then add `VITE_AUTH_EMAIL=1` in Netlify. (5) How to check it worked: sign in on two browsers and see the same Progress page. (6) Note: a free project pauses after about a week without use; un-pause it from the Supabase dashboard.

- [ ] **Step 6: Run** `npx vitest run tests/public-pages.test.tsx`. Expected: PASS.
- [ ] **Step 7: Commit.**

---

## Closing checks

- [ ] `npx tsc --noEmit -p .` → no output. `npx vitest run` → all files pass. `npm run validate:banks` → pass.
- [ ] `npm run build` with `.env.local` present, then start the `repsat-preview` config (port 4173) and check in the browser, signed out: `/account` shows "Continue with Google" and the email form; the sidebar shows "Sign in"; the homepage shows "Sign in"; the network log shows no request to Supabase on `/`, `/app`, `/practice` and one only after opening `/account`; no console errors. Clicking "Continue with Google" is expected to fail with a provider-not-enabled message until the owner finishes the setup guide: confirm the page shows that message and does not break.
- [ ] Build once more with the two Supabase settings removed (`.env.local` renamed for the run): no "Sign in" anywhere; restore the file.
- [ ] Clean up as always: unregister the preview's service worker, clear its caches, stop the preview, remove `dist`.
- [ ] Not verifiable here, say so in the final message: a real Google or email sign-in, two-device sync against the live project, and Google sign-in returning to the installed phone app.
