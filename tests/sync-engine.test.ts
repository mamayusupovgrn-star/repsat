import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_RUN_STORAGE_KEY,
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "../src/storage/storage-schema";
import { syncOnce } from "../src/sync/engine";
import { fingerprint } from "../src/sync/merge";
import { clearLocalProgress, hasLocalChanges, loadSyncState, saveSyncState } from "../src/sync/state";
import { fakeRemote, runs } from "./sync-helpers";

const H = RUN_HISTORY_STORAGE_KEY;
const M = MISTAKES_STORAGE_KEY;
const A = ACTIVITY_STORAGE_KEY;
const D = DAILY_STORAGE_KEY;
const P = PRACTICE_TESTS_STORAGE_KEY;
const T = TEST_DATE_STORAGE_KEY;
const opts = { canWriteLocal: () => true, now: () => 1000 };
const ids = (stored: string | null | undefined) => JSON.parse(stored!).map((item: { runId?: string; id?: string }) => item.runId ?? item.id);

describe("syncOnce", () => {
  beforeEach(() => saveSyncState({ ...loadSyncState(), userId: "u1", signedIn: true }));

  it("uploads this browser's progress to a new account", async () => {
    localStorage.setItem(T, "2027-03-13");
    const remote = fakeRemote();
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: false });
    expect(remote.row).toEqual({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
    expect(loadSyncState().base[T]).toBe(fingerprint("2027-03-13"));
    expect(loadSyncState().lastSyncedAt).toBe(1000);
    expect(hasLocalChanges(loadSyncState())).toBe(false);
  });

  it("downloads the account's progress to an empty browser", async () => {
    const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13", [H]: runs(["r1", 10]) } }, version: 4 });
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: true });
    expect(localStorage.getItem(T)).toBe("2027-03-13");
    expect(ids(localStorage.getItem(H))).toEqual(["r1"]);
    expect(remote.saves).toBe(0); // nothing new to upload
    expect(loadSyncState().version).toBe(4);
    expect(hasLocalChanges(loadSyncState())).toBe(false);
  });

  it("re-merges when another device saved first", async () => {
    localStorage.setItem(H, runs(["mine", 30]));
    const remote = fakeRemote({ doc: { format: 1, keys: {} }, version: 1 });
    remote.beforeSave = () => {
      remote.row = { doc: { format: 1, keys: { [H]: runs(["theirs", 20]) } }, version: 2 };
    };
    expect((await syncOnce(remote, opts)).kind).toBe("synced");
    expect(ids(remote.row!.doc.keys[H])).toEqual(["mine", "theirs"]);
    expect(ids(localStorage.getItem(H))).toEqual(["mine", "theirs"]);
  });

  it("gives up after three lost races and keeps local progress", async () => {
    localStorage.setItem(H, runs(["mine", 30]));
    const remote = fakeRemote({ doc: { format: 1, keys: {} }, version: 1 });
    remote.save = async () => false;
    expect((await syncOnce(remote, opts)).kind).toBe("error");
    expect(remote.loads).toBe(3);
    expect(ids(localStorage.getItem(H))).toEqual(["mine"]);
  });

  it("does not overwrite a change made during the round trip", async () => {
    localStorage.setItem(T, "2027-03-13");
    saveSyncState({ ...loadSyncState(), base: { [T]: fingerprint("2027-03-13") } });
    const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-05-01" } }, version: 1 });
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
    const remote = fakeRemote();
    remote.load = () => Promise.reject(new Error("offline"));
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
    expect(ids(localStorage.getItem(P))).toEqual(["open", "done"]);
    expect(remote.saves).toBe(0);
    expect(hasLocalChanges(loadSyncState())).toBe(false);
  });

  it("two tabs syncing at once end with the same result as one", async () => {
    localStorage.setItem(H, runs(["mine", 30]));
    const remote = fakeRemote({ doc: { format: 1, keys: { [H]: runs(["theirs", 20]) } }, version: 1 });
    await Promise.all([syncOnce(remote, opts), syncOnce(remote, opts)]);
    expect(ids(remote.row!.doc.keys[H])).toEqual(["mine", "theirs"]);
    expect(ids(localStorage.getItem(H))).toEqual(["mine", "theirs"]);
    expect(hasLocalChanges(loadSyncState())).toBe(false);
  });

  it("does not record a key it could not write", async () => {
    const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
    const setItem = Storage.prototype.setItem;
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
      if (key === T) throw new Error("full");
      setItem.call(this, key, value);
    });
    const outcome = await syncOnce(remote, opts);
    spy.mockRestore();
    expect(outcome.kind).toBe("error");
    expect(loadSyncState().base[T]).toBeUndefined();
  });

  it("keeps a key the server holds but this version doesn't know", async () => {
    localStorage.setItem(T, "2027-03-13");
    const remote = fakeRemote({ doc: { format: 1, keys: { "repsat:v1:future": "x" } as never }, version: 1 });
    await syncOnce(remote, opts);
    expect(remote.row!.doc.keys).toEqual({ "repsat:v1:future": "x", [T]: "2027-03-13" });
  });
});

describe("clearLocalProgress", () => {
  it("removes progress and the half-finished set, and leaves the theme", () => {
    [H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].forEach((key) => localStorage.setItem(key, "x"));
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    clearLocalProgress();
    expect([H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].map((key) => localStorage.getItem(key))).toEqual(Array(7).fill(null));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
