import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_RUN_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  NAME_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  WELCOME_STORAGE_KEY,
} from "../src/storage/storage-schema";
import * as runtime from "../src/sync/runtime";
import { CLEARED_KEY, clearLocalProgress, clearSyncState, HEARD_FROM_KEY, loadAccountName, loadSyncState, saveAccountName, saveSyncState, SYNC_STATE_KEY, type SyncState } from "../src/sync/state";
import { startOver } from "../src/sync/start-over";
import { fakeBackend, runs } from "./sync-helpers";

vi.mock("../src/sync/start-over", () => ({ startOver: vi.fn() }));

vi.mock("../src/sync/config", () => ({ SYNC_CONFIGURED: true, EMAIL_SIGN_IN: true, SUPABASE_URL: "https://accounts.test", SUPABASE_KEY: "k" }));

const H = RUN_HISTORY_STORAGE_KEY;
const T = TEST_DATE_STORAGE_KEY;
const U1 = { id: "u1", email: "a@b.co" };
const U2 = { id: "u2", email: "c@d.co" };
const blank: SyncState = { userId: null, email: null, signedIn: false, base: {}, shadow: {}, pending: [], version: null, forced: [], lastSyncedAt: null };
const state = (overrides: Partial<SyncState>) => ({ ...blank, ...overrides });
const row = (keys: Record<string, string>, version = 1) => ({ doc: { format: 1, keys }, version });
const setOnline = (online: boolean) => vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
const ids = (stored: string | null | undefined) => JSON.parse(stored!).map((run: { runId: string }) => run.runId);

/** A fresh runtime wired to the given sign-in service; counts how often that service is loaded */
function boot(backend: ReturnType<typeof fakeBackend>) {
  const loaded = { count: 0 };
  runtime.__setBackendForTests(() => {
    loaded.count += 1;
    return backend;
  });
  return loaded;
}

/** A browser already signed in as u1 and in step with the account */
function signedIn(backend: ReturnType<typeof fakeBackend>) {
  saveSyncState(state({ userId: "u1", signedIn: true }));
  backend.user = U1;
  return boot(backend);
}

/** What another tab does to the browser's storage, and the message the browser then sends this one */
function otherTab(changes: Record<string, string | null>) {
  for (const [key, newValue] of Object.entries(changes)) {
    if (newValue === null) localStorage.removeItem(key);
    else localStorage.setItem(key, newValue);
    window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
  }
}

afterEach(() => {
  vi.mocked(startOver).mockClear();
  runtime.__setBackendForTests(null);
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("sync runtime", () => {
  it("is off, and loads nothing, when the build has no Supabase settings", async () => {
    vi.resetModules();
    vi.doMock("../src/sync/config", () => ({ SYNC_CONFIGURED: false, EMAIL_SIGN_IN: false, SUPABASE_URL: "", SUPABASE_KEY: "" }));
    const off = await import("../src/sync/runtime");
    let loaded = 0;
    off.__setBackendForTests(() => {
      loaded += 1;
      return fakeBackend();
    });
    await off.start({ force: true });
    expect(off.getSnapshot()).toMatchObject({ configured: false, signedIn: false, status: "off" });
    expect(loaded).toBe(0);
    vi.doUnmock("../src/sync/config");
  });

  it("does not load the sign-in code for a browser that never signed in", async () => {
    const loaded = boot(fakeBackend({ user: U1 }));
    await runtime.start();
    expect(loaded.count).toBe(0);
    expect(runtime.getSnapshot()).toMatchObject({ configured: true, signedIn: false, status: "off" });
  });

  it("decides which question to ask", () => {
    expect(runtime.decideQuestion(state({ userId: "u1" }), "u1", true, true)).toBeNull();
    expect(runtime.decideQuestion(state({ userId: "u1" }), "u2", true, false)).toBe("replace");
    expect(runtime.decideQuestion(state({ userId: "u1" }), "u2", false, false)).toBeNull();
    expect(runtime.decideQuestion(state({ userId: null }), "u2", true, true)).toBe("is-it-yours");
    expect(runtime.decideQuestion(state({ userId: null }), "u2", true, false)).toBeNull();
    expect(runtime.decideQuestion(state({ userId: null }), "u2", false, true)).toBeNull();
  });

  it("uploads signed-out practice to a new account without asking", async () => {
    localStorage.setItem(T, "2027-03-13");
    const backend = fakeBackend({ user: U1 });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, email: "a@b.co", question: null, status: "idle" });
    expect(backend.store.row!.doc.keys).toEqual({ [T]: "2027-03-13" });
    expect(loadSyncState()).toMatchObject({ userId: "u1", signedIn: true });
  });

  it("asks before mixing existing practice into an account that has progress, and merges on yes", async () => {
    localStorage.setItem(T, "2027-03-13");
    localStorage.setItem(H, runs(["mine", 30]));
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("is-it-yours");
    expect(backend.store.saves).toBe(0);
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);

    await runtime.answerQuestion("merge");
    expect(runtime.getSnapshot().question).toBeNull();
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13");
    expect(ids(localStorage.getItem(H))).toEqual(["mine", "theirs"]);
    expect(localStorage.getItem(T)).toBe("2027-03-13");
  });

  it("does not ask about a test date on its own: it joins the account quietly", async () => {
    localStorage.setItem(T, "2027-03-13");
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, question: null });
    expect(ids(localStorage.getItem(H))).toEqual(["theirs"]);
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13");
  });

  it("does not ask about a goal on its own either", async () => {
    localStorage.setItem(GOAL_STORAGE_KEY, '{"rw":750,"math":650}');
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, question: null });
    expect(backend.store.row!.doc.keys[GOAL_STORAGE_KEY]).toBe('{"rw":750,"math":650}');
  });

  it("does not ask about a name on its own, and takes it to the account", async () => {
    localStorage.setItem(NAME_STORAGE_KEY, "Sam Lee");
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, question: null });
    expect(backend.store.row!.doc.keys[NAME_STORAGE_KEY]).toBe("Sam Lee");
  });

  it("does not ask about welcome answers on their own, and takes them to the account", async () => {
    localStorage.setItem(WELCOME_STORAGE_KEY, '{"want":["math"],"done":"2027-01-10"}');
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, question: null });
    expect(backend.store.row!.doc.keys[WELCOME_STORAGE_KEY]).toBe('{"want":["math"],"done":"2027-01-10"}');
  });

  it("sends how the student heard about Repset at once, and keeps no copy", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    runtime.heardFrom("friend");
    await vi.waitFor(() => expect(backend.calls).toContain("heardFrom:friend"));
    await vi.waitFor(() => expect(localStorage.getItem(HEARD_FROM_KEY)).toBeNull());
    expect(JSON.stringify(backend.store.row?.doc ?? {})).not.toContain("friend");
  });

  it("sends it on the next visit when it couldn't be sent, and never an answer the app doesn't offer", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.heardFails = true;
    await runtime.start();
    runtime.heardFrom("youtube");
    runtime.heardFrom("my uncle");
    await vi.waitFor(() => expect(localStorage.getItem(HEARD_FROM_KEY)).toBe("youtube"));
    backend.heardFails = false;
    // The next visit: the page loads afresh
    boot(backend);
    await runtime.start();
    await vi.waitFor(() => expect(backend.calls).toContain("heardFrom:youtube"));
    await vi.waitFor(() => expect(localStorage.getItem(HEARD_FROM_KEY)).toBeNull());
    expect(backend.calls.filter((call) => call.startsWith("heardFrom"))).toEqual(["heardFrom:youtube"]);
  });

  it("drops an unsent answer at sign-out: the next student here didn't give it", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.heardFails = true;
    await runtime.start();
    runtime.heardFrom("search");
    await runtime.signOut(true);
    expect(localStorage.getItem(HEARD_FROM_KEY)).toBeNull();
  });

  it("brings the name chosen on another device", async () => {
    const backend = fakeBackend({ row: row({ [NAME_STORAGE_KEY]: "Sam Lee" }) });
    signedIn(backend);
    await runtime.start();
    expect(localStorage.getItem(NAME_STORAGE_KEY)).toBe("Sam Lee");
  });

  it("knows the account's name, how it signed in and since when", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.user = { ...U1, name: "Ada Park", provider: "google", since: "2026-12-22T10:00:00Z" };
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ name: "Ada Park", provider: "google", since: "2026-12-22T10:00:00Z" });
    expect(loadAccountName()).toBe("Ada Park");
    await runtime.signOut(true);
    expect(runtime.getSnapshot()).toMatchObject({ name: null, provider: null, since: null });
    expect(loadAccountName()).toBeNull();
  });

  it("has the account's name at once on the next visit, for the greeting", async () => {
    saveSyncState(state({ userId: "u1", signedIn: true }));
    saveAccountName("Ada Park");
    vi.resetModules();
    // The first test of this file took the stand-in settings away for modules loaded afresh
    vi.doMock("../src/sync/config", () => ({ SYNC_CONFIGURED: true, EMAIL_SIGN_IN: true, SUPABASE_URL: "https://accounts.test", SUPABASE_KEY: "k" }));
    const fresh = await import("../src/sync/runtime");
    expect(fresh.getSnapshot()).toMatchObject({ signedIn: true, name: "Ada Park" });
    saveSyncState(state({ userId: "u1", signedIn: false }));
    vi.resetModules();
    expect((await import("../src/sync/runtime")).getSnapshot().name).toBeNull();
    vi.doUnmock("../src/sync/config");
  });

  it("signs out on every device, and keeps this browser's progress", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    localStorage.setItem(H, runs(["mine", 30]));
    await runtime.start();
    localStorage.setItem(T, "2027-03-13"); // not synced yet
    await runtime.signOutEverywhere();
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13"); // went up first
    expect(backend.calls).toContain("signOutEverywhere");
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
    expect(loadSyncState()).toMatchObject({ userId: "u1", signedIn: false });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("stays signed in when the other devices couldn't be signed out", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    backend.everywhereFails = true;
    await expect(runtime.signOutEverywhere()).rejects.toThrow("Failed to fetch");
    expect(loadSyncState()).toMatchObject({ signedIn: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true });
  });

  it("does not ask to replace a browser that holds nothing from the last account", async () => {
    saveSyncState(state({ userId: "u1", signedIn: false }));
    const backend = fakeBackend({ user: U2, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, question: null });
    expect(ids(localStorage.getItem(H))).toEqual(["theirs"]);
    expect(loadSyncState()).toMatchObject({ userId: "u2", signedIn: true });
  });

  it("still asks before another account's test date could reach this one", async () => {
    saveSyncState(state({ userId: "u1", signedIn: false }));
    localStorage.setItem(T, "2027-03-13");
    const backend = fakeBackend({ user: U2, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("replace");
    expect(backend.store.saves).toBe(0);
  });

  it("replaces this browser's progress on 'It's not mine'", async () => {
    localStorage.setItem(H, runs(["mine", 30]));
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, "{}");
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    await runtime.answerQuestion("replace");
    expect(ids(localStorage.getItem(H))).toEqual(["theirs"]);
    expect(localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();
    expect(backend.store.saves).toBe(0);
  });

  it("never merges two accounts", async () => {
    saveSyncState(state({ userId: "u1" }));
    localStorage.setItem(H, runs(["mine", 30]));
    const backend = fakeBackend({ user: U2, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("replace");
    expect(backend.store.loads).toBe(0);

    await runtime.answerQuestion("cancel");
    expect(backend.calls).toContain("signOut");
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, question: null });
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
    expect(backend.store.saves).toBe(0);
  });

  it("goes quietly back to signed-out when the session is gone", async () => {
    saveSyncState(state({ userId: "u1", signedIn: true }));
    localStorage.setItem(T, "2027-03-13");
    boot(fakeBackend({ user: null }));
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
    expect(loadSyncState().signedIn).toBe(false);
    expect(localStorage.getItem(T)).toBe("2027-03-13");
  });

  it("signs out quietly when the account was deleted on another device", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.store.load = async () => {
      backend.user = null; // the server no longer knows this user
      throw new Error("violates foreign key constraint");
    };
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("reads Safari's 'Load failed' as offline too", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.store.load = () => Promise.reject(new TypeError("Load failed"));
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "offline" });
  });

  it("says offline for a network failure and error for anything else", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.store.load = () => Promise.reject(new TypeError("Failed to fetch"));
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "offline" });

    backend.store.load = () => Promise.reject(new Error("permission denied"));
    await runtime.syncNow();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "error" });
  });

  it("stays signed in while the sign-in service can't be reached", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    backend.getUser = () => Promise.reject(new TypeError("Failed to fetch"));
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "offline" });
    expect(loadSyncState().signedIn).toBe(true);
  });

  it("starts syncing once the connection returns, when the app was opened without one", async () => {
    const backend = fakeBackend();
    const getUser = backend.getUser;
    backend.getUser = () => Promise.reject(new TypeError("Failed to fetch"));
    signedIn(backend);
    await runtime.start();
    expect(runtime.getSnapshot().status).toBe("offline");

    backend.getUser = getUser;
    localStorage.setItem(T, "2027-03-13");
    window.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(backend.store.row?.doc.keys[T]).toBe("2027-03-13"));
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "idle", email: "a@b.co" });
  });

  it("recovers when the sign-in code itself couldn't be downloaded at first", async () => {
    const backend = fakeBackend();
    saveSyncState(state({ userId: "u1", signedIn: true }));
    backend.user = U1;
    let online = false;
    runtime.__setBackendForTests(() => {
      if (!online) throw new TypeError("Failed to fetch dynamically imported module");
      return backend;
    });
    await runtime.start();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, status: "offline" });

    online = true;
    localStorage.setItem(T, "2027-03-13");
    await runtime.syncNow();
    expect(backend.store.row?.doc.keys[T]).toBe("2027-03-13");
    expect(runtime.getSnapshot().status).toBe("idle");
  });

  it("follows another tab that signed out and removed everything", async () => {
    const backend = fakeBackend({ row: row({ [H]: runs(["theirs", 20]) }) });
    signedIn(backend);
    await runtime.start();
    expect(ids(localStorage.getItem(H))).toEqual(["theirs"]);
    // The other tab: "Remove from this browser"
    clearLocalProgress();
    clearSyncState();
    const loads = backend.store.loads;

    await runtime.syncNow();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
    expect(loadSyncState()).toEqual(blank); // not marked as that account's again
    expect(localStorage.getItem(H)).toBeNull(); // and nothing downloaded back
    expect(backend.store.loads).toBe(loads);
  });

  it("follows another tab that signed out and kept its progress", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    saveSyncState({ ...loadSyncState(), signedIn: false });
    localStorage.setItem(T, "2027-03-13");
    await runtime.syncNow();
    expect(runtime.getSnapshot().signedIn).toBe(false);
    expect(backend.store.row?.doc.keys[T]).toBeUndefined();
  });

  it("says to update, and stops asking every ten seconds, when the account holds something it can't read", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend({ row: row({ [H]: '[{"runId":"from-a-newer-app"}]' }) });
    localStorage.setItem(H, runs(["mine", 30]));
    signedIn(backend);
    await runtime.start();
    expect(runtime.getSnapshot().status).toBe("outdated");
    const loads = backend.store.loads;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(backend.store.loads).toBe(loads);
    expect(backend.store.row?.doc.keys[H]).toBe('[{"runId":"from-a-newer-app"}]');
  });

  it("waits on exam screens and syncs on leaving", async () => {
    const backend = fakeBackend({ row: row({ [T]: "2027-03-13" }) });
    signedIn(backend);
    runtime.setPath("/run/rw");
    await runtime.start();
    await runtime.syncNow();
    expect(backend.store.loads).toBe(0);
    expect(localStorage.getItem(T)).toBeNull();

    runtime.setPath("/progress");
    await vi.waitFor(() => expect(localStorage.getItem(T)).toBe("2027-03-13"));
  });

  it("sends practice from an exam screen without touching this browser's progress", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend({ row: row({ [T]: "2027-03-13" }) });
    signedIn(backend);
    runtime.setPath("/practice/topic/transitions");
    await runtime.start();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(backend.store.loads).toBe(0); // nothing to send
    localStorage.setItem(H, runs(["mine", 30]));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(ids(backend.store.row!.doc.keys[H])).toEqual(["mine"]);
    expect(localStorage.getItem(T)).toBeNull();
    runtime.setPath("/practice");
    await vi.advanceTimersByTimeAsync(0);
    expect(localStorage.getItem(T)).toBe("2027-03-13");
  });

  it("asks no sign-in question on an exam screen, and sends nothing until it is answered", async () => {
    localStorage.setItem(H, runs(["mine", 30]));
    const backend = fakeBackend({ user: U1, row: row({ [H]: runs(["theirs", 20]) }) });
    boot(backend);
    runtime.setPath("/run/rw");
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBeNull();
    expect(backend.store.saves).toBe(0);
    runtime.setPath("/account");
    await vi.waitFor(() => expect(runtime.getSnapshot().question).toBe("is-it-yours"));
  });

  it("sends the latest practice as the student leaves the tab", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    runtime.setPath("/run/rw");
    localStorage.setItem(T, "2027-03-13");
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() => expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13"));
  });

  it("an open page picks up another device's practice, and looks before it downloads", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend({ row: row({ [T]: "2027-03-13" }) });
    signedIn(backend);
    await runtime.start();
    const { loads } = backend.store;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(backend.store.looks).toBeGreaterThan(0);
    expect(backend.store.loads).toBe(loads);
    backend.store.row = row({ [T]: "2027-05-01" }, 2);
    await vi.advanceTimersByTimeAsync(32_000);
    expect(localStorage.getItem(T)).toBe("2027-05-01");
  });

  it("looks for new practice when another page opens, but not at every click", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend({ row: row({ [T]: "2027-03-13" }) });
    signedIn(backend);
    await runtime.start();
    await vi.advanceTimersByTimeAsync(6_000);
    const { looks } = backend.store;
    runtime.setPath("/progress");
    runtime.setPath("/mistakes");
    await vi.advanceTimersByTimeAsync(0);
    expect(backend.store.looks).toBe(looks + 1);
  });

  it("tries less and less often while the service is broken, and at once when the connection returns", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    let tries = 0;
    const { load } = backend.store;
    backend.store.load = () => {
      tries += 1;
      return Promise.reject(new Error("server is broken"));
    };
    localStorage.setItem(T, "2027-03-13");
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(tries).toBeGreaterThan(3);
    expect(tries).toBeLessThan(10); // every ten seconds would be 60
    backend.store.load = load;
    window.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(0);
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13");
  });

  it("says offline at once, without trying, and catches up by itself", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    const { loads } = backend.store;
    const online = setOnline(false);
    window.dispatchEvent(new Event("offline"));
    expect(runtime.getSnapshot().status).toBe("offline");
    localStorage.setItem(T, "2027-03-13");
    await runtime.syncNow();
    expect(runtime.getSnapshot().status).toBe("offline");
    expect(backend.store.loads).toBe(loads);
    online.mockReturnValue(true);
    window.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(backend.store.row?.doc.keys[T]).toBe("2027-03-13"));
  });

  it("stops saying offline once the service answers again, with nothing waiting to be sent", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend();
    signedIn(backend);
    const { load } = backend.store;
    backend.store.load = () => Promise.reject(new TypeError("Failed to fetch"));
    await runtime.start();
    expect(runtime.getSnapshot().status).toBe("offline");
    backend.store.load = load;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(runtime.getSnapshot().status).toBe("idle");
  });

  it("recovers by itself when the sign-in code couldn't be downloaded", async () => {
    const backend = fakeBackend();
    saveSyncState(state({ userId: "u1", signedIn: true }));
    backend.user = U1;
    let online = false;
    runtime.__setBackendForTests(() => {
      if (!online) throw new TypeError("Failed to fetch dynamically imported module");
      return backend;
    });
    await runtime.start();
    online = true;
    window.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(runtime.getSnapshot()).toMatchObject({ status: "idle", email: "a@b.co" }));
  });

  it("asks before another account's unfinished test could reach this student, and clears it", async () => {
    saveSyncState(state({ userId: "u1", signedIn: false }));
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, '{"runId":"half"}');
    boot(fakeBackend({ user: U2 }));
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("replace");
    await runtime.answerQuestion("replace");
    expect(localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();
  });

  it("knows a student who deleted the account and signed up again, and asks nothing", async () => {
    const first = fakeBackend();
    signedIn(first);
    localStorage.setItem(H, runs(["mine", 30]));
    await runtime.start();
    saveSyncState({ ...loadSyncState(), signedIn: false }); // signed out when the account went
    const again = fakeBackend({ user: { id: "u9", email: "A@b.co" }, row: row({ [H]: runs(["later", 40]) }) });
    boot(again);
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBeNull();
    expect(ids(localStorage.getItem(H))).toEqual(["later", "mine"]);
    expect(loadSyncState().userId).toBe("u9");
  });

  it("bumps progressVersion only when a sync changed local progress", async () => {
    const backend = fakeBackend({ row: row({ [T]: "2027-03-13" }) });
    signedIn(backend);
    const before = runtime.getSnapshot().progressVersion;
    await runtime.start();
    expect(runtime.getSnapshot().progressVersion).toBe(before + 1);
    await runtime.syncNow();
    expect(runtime.getSnapshot().progressVersion).toBe(before + 1);
    expect(runtime.getSnapshot().lastSyncedAt).not.toBeNull();
  });

  it("uploads a local change about ten seconds later", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    localStorage.setItem(T, "2027-03-13");
    await vi.advanceTimersByTimeAsync(10_000);
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13");
  });

  it("syncs when the tab comes back and when the connection returns", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    const loads = backend.store.loads;
    window.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(backend.store.loads).toBe(loads + 1));
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() => expect(backend.store.loads).toBe(loads + 2));
  });

  it("signs in with an emailed code", async () => {
    const backend = fakeBackend();
    boot(backend);
    await runtime.sendEmailCode("a@b.co");
    expect(backend.calls).toEqual(["send:a@b.co"]);
    await runtime.verifyEmailCode("a@b.co", "123456");
    expect(backend.calls).toContain("verify:a@b.co:123456");
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: true, email: "a@b.co" });
  });

  it("sends Google back to the account page", async () => {
    const backend = fakeBackend();
    boot(backend);
    await runtime.signInWithGoogle();
    expect(backend.calls).toEqual([`google:${window.location.origin}/account`]);
  });

  it("signing out can keep this browser's progress", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    localStorage.setItem(H, runs(["mine", 30]));
    await runtime.start();
    localStorage.setItem(T, "2027-03-13"); // not synced yet
    await runtime.signOut(true);
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13"); // went up first
    expect(backend.calls).toContain("signOut");
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
    expect(loadSyncState()).toMatchObject({ userId: "u1", signedIn: false });
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("signing out can remove this browser's progress", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    localStorage.setItem(H, runs(["mine", 30]));
    await runtime.start();
    localStorage.setItem(T, "2027-03-13");
    const before = runtime.getSnapshot().progressVersion;
    await runtime.signOut(false);
    expect(backend.store.row!.doc.keys[T]).toBe("2027-03-13");
    expect(localStorage.getItem(H)).toBeNull();
    expect(localStorage.getItem(SYNC_STATE_KEY)).toBeNull();
    expect(runtime.getSnapshot().progressVersion).toBe(before + 1);
  });

  it("does not remove practice the account doesn't have, unless the student insists", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    await runtime.start();
    localStorage.setItem(H, runs(["mine", 30]));
    setOnline(false);
    expect(await runtime.signOut(false)).toBe(false);
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
    expect(runtime.getSnapshot().signedIn).toBe(true);
    expect(backend.calls).not.toContain("signOut");
    expect(await runtime.signOut(false, true)).toBe(true);
    expect(localStorage.getItem(H)).toBeNull();
    expect(runtime.getSnapshot().signedIn).toBe(false);
  });

  it("signs out within seconds when the service never answers, and nothing comes back later", async () => {
    vi.useFakeTimers();
    const backend = fakeBackend({ row: row({ [H]: runs(["theirs", 20]) }) });
    signedIn(backend);
    await runtime.start();
    const { load } = backend.store;
    let answer = () => {};
    backend.store.load = () => new Promise((resolve) => (answer = () => void load().then(resolve)));
    let done: boolean | undefined;
    void runtime.signOut(false).then((left) => (done = left));
    await vi.advanceTimersByTimeAsync(5_000);
    expect(done).toBe(true);
    answer();
    await vi.advanceTimersByTimeAsync(100);
    expect(localStorage.getItem(H)).toBeNull();
    expect(localStorage.getItem(SYNC_STATE_KEY)).toBeNull();
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("takes the saved sign-in out of the browser even when the sign-in code can't be loaded", async () => {
    saveSyncState(state({ userId: "u1", signedIn: true }));
    localStorage.setItem("sb-accounts-auth-token", "{}");
    localStorage.setItem("sb-accounts-auth-token-code-verifier", "x");
    localStorage.setItem("sb-other-auth-token", "{}");
    runtime.__setBackendForTests(() => {
      throw new TypeError("Failed to fetch dynamically imported module");
    });
    await runtime.start();
    expect(await runtime.signOut(true)).toBe(true);
    expect(Object.keys(localStorage).filter((key) => key.startsWith("sb-"))).toEqual(["sb-other-auth-token"]);
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("stays signed out when the first meeting with the account was still on its way", async () => {
    vi.useFakeTimers();
    localStorage.setItem(H, runs(["mine", 30]));
    const backend = fakeBackend({ user: U1 });
    let answer = () => {};
    backend.store.load = () => new Promise((resolve) => (answer = () => resolve(null)));
    boot(backend);
    void runtime.start({ force: true });
    await vi.advanceTimersByTimeAsync(0);
    const out = runtime.signOut(true);
    await vi.advanceTimersByTimeAsync(5_000);
    await out;
    answer();
    await vi.advanceTimersByTimeAsync(100);
    expect(loadSyncState().signedIn).toBe(false);
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
    expect(backend.store.saves).toBe(0);
  });

  it("stays signed out when the check of who is signed in answers late", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    let answer = () => {};
    backend.getUser = () => new Promise((resolve) => (answer = () => resolve(U1)));
    const starting = runtime.start();
    await vi.waitFor(() => expect(runtime.getSnapshot().signedIn).toBe(true));
    await runtime.signOut(true);
    answer();
    await starting;
    expect(loadSyncState().signedIn).toBe(false);
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, status: "off" });
  });

  it("deleting the account keeps local progress and forgets the account", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    localStorage.setItem(H, runs(["mine", 30]));
    await runtime.start();
    await runtime.deleteAccount();
    expect(backend.calls).toContain("deleteAccount");
    expect(loadSyncState()).toMatchObject({ userId: null, signedIn: false, base: {} });
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
    expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, email: null });
  });

  it("asks the next student about practice that a deleted account left behind", async () => {
    const backend = fakeBackend();
    signedIn(backend);
    localStorage.setItem(H, runs(["theirs", 30]));
    await runtime.start();
    await runtime.deleteAccount();

    // A new account, with nothing in it yet
    backend.user = U2;
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("is-it-yours");
    expect(backend.store.row).toBeNull();
    await runtime.answerQuestion("replace");
    expect(localStorage.getItem(H)).toBeNull();
    expect(backend.store.row?.doc.keys[H]).toBeUndefined();
  });

  it("asks about a deleted account's unfinished test and goal too, but not about an empty browser", async () => {
    saveSyncState(state({ leftover: true }));
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, '{"runId":"theirs"}');
    boot(fakeBackend({ user: U2 }));
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBe("is-it-yours");

    localStorage.removeItem(ACTIVE_RUN_STORAGE_KEY);
    saveSyncState(state({ leftover: true }));
    boot(fakeBackend({ user: U2 }));
    await runtime.start({ force: true });
    expect(runtime.getSnapshot().question).toBeNull();
    expect(loadSyncState()).toMatchObject({ userId: "u2", signedIn: true });
    expect(loadSyncState().leftover).toBeUndefined();
  });

  it("a student who deleted the account can add the practice to a new one", async () => {
    saveSyncState(state({ leftover: true }));
    localStorage.setItem(H, runs(["mine", 30]));
    const backend = fakeBackend({ user: U2 });
    boot(backend);
    await runtime.start({ force: true });
    await runtime.answerQuestion("merge");
    expect(ids(backend.store.row?.doc.keys[H])).toEqual(["mine"]);
  });

  describe("with another tab open", () => {
    it("tells the others once the progress and the saved sign-in are gone, and doesn't open itself afresh", async () => {
      const backend = fakeBackend();
      signedIn(backend);
      await runtime.start();
      const before = localStorage.getItem(CLEARED_KEY);
      let during: string | null = "not reached";
      const signOut = backend.signOut;
      backend.signOut = async () => {
        during = localStorage.getItem(CLEARED_KEY);
        await signOut();
      };
      await runtime.signOut(false);
      // Told earlier, a tab on the Account page would find the sign-in still there and take it up again
      expect(during).toBe(before);
      expect(localStorage.getItem(CLEARED_KEY)).not.toBe(before);
      document.dispatchEvent(new Event("visibilitychange"));
      expect(startOver).not.toHaveBeenCalled();
    });

    it("starts over when the progress was removed there, whoever was signed in here", async () => {
      boot(fakeBackend());
      await runtime.start();
      otherTab({ [CLEARED_KEY]: "1" });
      expect(startOver).toHaveBeenCalledTimes(1);
      otherTab({ [T]: "2027-03-13" });
      expect(startOver).toHaveBeenCalledTimes(1);
    });

    it("starts over when it wakes up, having missed the message", async () => {
      signedIn(fakeBackend());
      await runtime.start();
      localStorage.setItem(CLEARED_KEY, "1");
      window.dispatchEvent(new Event("pageshow"));
      expect(startOver).toHaveBeenCalledTimes(1);
      expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, email: null });
    });

    it("tells them when 'It's not mine' removes practice", async () => {
      saveSyncState(state({ userId: "u1" }));
      localStorage.setItem(H, runs(["theirs", 30]));
      boot(fakeBackend({ user: U2 }));
      await runtime.start({ force: true });
      const before = localStorage.getItem(CLEARED_KEY);
      await runtime.answerQuestion("replace");
      expect(localStorage.getItem(CLEARED_KEY)).not.toBe(before);
    });

    it("stops showing the account at once when it was signed out there and the progress stays", async () => {
      signedIn(fakeBackend());
      await runtime.start();
      expect(runtime.getSnapshot().email).toBe("a@b.co");
      otherTab({ [SYNC_STATE_KEY]: JSON.stringify({ ...loadSyncState(), signedIn: false }) });
      expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, email: null });
      expect(startOver).not.toHaveBeenCalled();
    });

    it("drops the question, and the email above it, when it was cancelled there", async () => {
      saveSyncState(state({ userId: "u1" }));
      localStorage.setItem(H, runs(["theirs", 30]));
      boot(fakeBackend({ user: U2 }));
      await runtime.start({ force: true });
      expect(runtime.getSnapshot()).toMatchObject({ question: "replace", email: "c@d.co" });
      // The library's own notes change during a sign-in; that is no sign-out
      otherTab({ "sb-accounts-auth-token-code-verifier": null });
      expect(runtime.getSnapshot().signedIn).toBe(true);
      otherTab({ "sb-accounts-auth-token": null });
      expect(runtime.getSnapshot()).toMatchObject({ signedIn: false, email: null, question: null });
    });
  });

  it("forceKeys is a no-op when signed out", () => {
    boot(fakeBackend());
    runtime.forceKeys([H]);
    expect(loadSyncState().forced).toEqual([]);
  });

  it("forceKeys sends a cleared history to the account", async () => {
    const backend = fakeBackend({ row: row({ [H]: runs(["r1", 10]) }) });
    signedIn(backend);
    await runtime.start();
    localStorage.removeItem(H);
    runtime.forceKeys([H]);
    await vi.waitFor(() => expect(backend.store.row!.doc.keys[H]).toBe("[]"));
  });

  it("tells subscribers when something changes", async () => {
    const backend = fakeBackend({ user: U1 });
    boot(backend);
    const listener = vi.fn();
    const unsubscribe = runtime.subscribe(listener);
    await runtime.start({ force: true });
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });
});
