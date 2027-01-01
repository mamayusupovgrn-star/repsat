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
import { syncOnce, toRemoteDoc } from "../src/sync/engine";
import { fingerprint } from "../src/sync/merge";
import { clearLocalProgress, hasLocalChanges, loadSyncState, saveSyncState, SYNC_STATE_KEY } from "../src/sync/state";
import { fakeRemote, runs, validRun } from "./sync-helpers";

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
    expect(remote.row).toMatchObject({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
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

  it("takes up an earlier day that was put back in the account (the safety copies)", async () => {
    const goodDay = { [H]: runs(["r1", 10], ["r2", 20]), [M]: '{"q1":{"box":1,"dueOn":"2026-12-21","addedOn":"2026-12-20"}}', [T]: "2027-03-13", [A]: '{"2026-12-20":3}' };
    const spoiled = { [H]: runs(["r1", 10]), [M]: "{}", [T]: "2027-05-01", [A]: '{"2026-12-20":1}' };
    for (const [key, value] of Object.entries(spoiled)) localStorage.setItem(key, value);
    const remote = fakeRemote({ doc: { format: 1, keys: spoiled }, version: 8 });
    await syncOnce(remote, opts); // this browser and the account both hold the spoiled progress
    remote.row = { doc: { format: 1, keys: goodDay }, version: 9 };
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: true });
    expect(ids(localStorage.getItem(H))).toEqual(ids(goodDay[H]));
    for (const key of [M, T, A] as const) expect(localStorage.getItem(key)).toBe(goodDay[key]);
    expect(remote.row!.doc.keys).toEqual(goodDay); // and the spoiled values never go back up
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
    expect(remote.row!.doc.keys[T]).toBe("2027-08-22");
  });

  it("keeps an answer given while the save is on its way, and counts it once", async () => {
    localStorage.setItem(A, '{"2026-12-20":3}');
    const remote = fakeRemote({ doc: { format: 1, keys: {} }, version: 1 });
    remote.beforeSave = () => localStorage.setItem(A, '{"2026-12-20":4}');
    await syncOnce(remote, opts);
    expect(localStorage.getItem(A)).toBe('{"2026-12-20":4}');
    expect(hasLocalChanges(loadSyncState())).toBe(true); // goes up at the next sync
    await syncOnce(remote, opts);
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":4}');
  });

  it("sends practice from an exam screen, writes nothing there, and never counts it twice", async () => {
    localStorage.setItem(A, '{"2026-12-20":1}');
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    remote.row = { doc: { format: 1, keys: { [A]: '{"2026-12-20":3}' } }, version: 2 }; // two more on another device
    const onExam = { ...opts, canWriteLocal: () => false };
    localStorage.setItem(A, '{"2026-12-20":2}');
    await syncOnce(remote, onExam);
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":4}');
    expect(localStorage.getItem(A)).toBe('{"2026-12-20":2}');
    expect(hasLocalChanges(loadSyncState())).toBe(false);
    localStorage.setItem(A, '{"2026-12-20":3}');
    await syncOnce(remote, onExam);
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":5}');
    await syncOnce(remote, opts);
    expect(localStorage.getItem(A)).toBe('{"2026-12-20":5}');
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":5}');
  });

  it("counts practice once when the page was closed before the answer to a save arrived", async () => {
    localStorage.setItem(A, '{"2026-12-20":1}');
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    remote.row = { ...remote.row!, doc: { ...remote.row!.doc, keys: { [A]: '{"2026-12-20":3}' } } };
    localStorage.setItem(A, '{"2026-12-20":2}');
    const save = remote.save;
    remote.save = async (...args) => {
      await save(...args);
      throw new TypeError("Failed to fetch");
    };
    expect((await syncOnce(remote, opts)).kind).toBe("error");
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":4}');
    remote.save = save;
    expect((await syncOnce(remote, opts)).kind).toBe("synced");
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":4}');
    expect(localStorage.getItem(A)).toBe('{"2026-12-20":4}');
  });

  it("two tabs syncing at once count the same practice once", async () => {
    localStorage.setItem(A, '{"2026-12-20":1}');
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    remote.row = { doc: { format: 1, keys: { [A]: '{"2026-12-20":3}' } }, version: 2 };
    localStorage.setItem(A, '{"2026-12-20":2}');
    await Promise.all([syncOnce(remote, opts), syncOnce(remote, opts)]);
    await syncOnce(remote, opts);
    expect(remote.row!.doc.keys[A]).toBe('{"2026-12-20":4}');
  });

  it("never adds practice again and again when the browser has no room for its notes", async () => {
    localStorage.setItem(A, '{"2026-12-20":1}');
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    remote.row = { doc: { format: 1, keys: { [A]: '{"2026-12-20":3}' } }, version: 2 };
    localStorage.setItem(A, '{"2026-12-20":2}');
    const setItem = Storage.prototype.setItem;
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
      if (key === SYNC_STATE_KEY && value.length > 250) throw new Error("full");
      setItem.call(this, key, value);
    });
    for (let i = 0; i < 4; i += 1) await syncOnce(remote, opts);
    spy.mockRestore();
    expect(JSON.parse(remote.row!.doc.keys[A]!)["2026-12-20"]).toBeLessThanOrEqual(4);
  });

  it("stops when the student signed out meanwhile, and puts nothing back", async () => {
    const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
    remote.afterLoad = () => localStorage.removeItem(SYNC_STATE_KEY);
    expect(await syncOnce(remote, opts)).toEqual({ kind: "busy" });
    expect(localStorage.getItem(T)).toBeNull();
    expect(localStorage.getItem(SYNC_STATE_KEY)).toBeNull();
  });

  it("touches nothing local while an exam screen is open", async () => {
    const remote = fakeRemote({ doc: { format: 1, keys: { [T]: "2027-03-13" } }, version: 1 });
    expect(await syncOnce(remote, { ...opts, canWriteLocal: () => false })).toEqual({ kind: "busy" });
    expect(localStorage.getItem(T)).toBeNull();
    expect(loadSyncState().base[T]).toBeUndefined(); // not taken yet, so not recorded as taken
  });

  it("a review done after a sync that ended on an exam screen is not undone", async () => {
    const m0 = { q1: { box: 1, dueOn: "2026-12-20", addedOn: "2026-12-01" } };
    localStorage.setItem(M, JSON.stringify(m0));
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    // A set adds a miss; the sync that uploads it finishes after the student opened the review
    const m1 = { ...m0, q2: { box: 1, dueOn: "2026-12-22", addedOn: "2026-12-22" } };
    localStorage.setItem(M, JSON.stringify(m1));
    expect(await syncOnce(remote, { ...opts, canWriteLocal: () => false })).toEqual({ kind: "busy" });
    // The review moves both questions up a box
    const m2 = JSON.stringify({
      q1: { box: 2, dueOn: "2026-12-25", addedOn: "2026-12-01" },
      q2: { box: 2, dueOn: "2026-12-25", addedOn: "2026-12-22" },
    });
    localStorage.setItem(M, m2);
    await syncOnce(remote, opts);
    expect(localStorage.getItem(M)).toBe(m2);
    expect(remote.row!.doc.keys[M]).toBe(m2);
  });

  it("a second change made during the round trip is not merged away at the next sync", async () => {
    const entry = { box: 1, dueOn: "2026-12-20", addedOn: "2026-12-01" };
    localStorage.setItem(M, JSON.stringify({ q1: entry, q2: entry, q3: entry }));
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    // The student removes q1, and removes q2 while that sync is in flight
    localStorage.setItem(M, JSON.stringify({ q2: entry, q3: entry }));
    remote.afterLoad = () => localStorage.setItem(M, JSON.stringify({ q3: entry }));
    await syncOnce(remote, opts);
    await syncOnce(remote, opts);
    expect(Object.keys(JSON.parse(localStorage.getItem(M)!))).toEqual(["q3"]);
    expect(Object.keys(JSON.parse(remote.row!.doc.keys[M]!))).toEqual(["q3"]);
  });

  it("settles when the account holds 20 finished practice tests and this browser has one in progress", async () => {
    const test = (id: string, at?: number) => ({ id, sections: ["rw"], timingMode: "timed", startedAtEpochMs: 1, modules: {}, ...(at ? { completedAtEpochMs: at } : {}) });
    const twenty = Array.from({ length: 20 }, (_, i) => test(`d${i}`, 1000 - i));
    localStorage.setItem(P, JSON.stringify([test("open"), ...twenty.slice(1)]));
    const remote = fakeRemote({ doc: { format: 1, keys: { [P]: JSON.stringify(twenty) } }, version: 1 });
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: true });
    expect(ids(localStorage.getItem(P))).toEqual(["open", ...twenty.map((t) => t.id)]);
    expect(hasLocalChanges(loadSyncState())).toBe(false);
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: false });
  });

  it("leaves a value it can't read on the account exactly as it is, and still syncs the rest", async () => {
    localStorage.setItem(H, runs(["old1", 10]));
    const remote = fakeRemote();
    await syncOnce(remote, opts);
    // A newer app saved a kind of set this version doesn't know
    const newer = JSON.stringify([{ ...validRun("set4", 50), moduleNumber: 4 }, validRun("old1", 10)]);
    remote.row = { doc: { format: 1, keys: { [H]: newer } }, version: 2 };
    localStorage.setItem(H, runs(["mine", 60], ["old1", 10]));
    localStorage.setItem(T, "2027-03-13");
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: false, unreadable: true });
    expect(remote.row!.doc.keys[H]).toBe(newer);
    expect(remote.row!.doc.keys[T]).toBe("2027-03-13");
    expect(ids(localStorage.getItem(H))).toEqual(["mine", "old1"]);
    expect(hasLocalChanges(loadSyncState())).toBe(true); // still owed to the account
  });

  it("Clear History still replaces a value it can't read", async () => {
    const remote = fakeRemote({ doc: { format: 1, keys: { [H]: '[{"runId":"x"}]' } }, version: 1 });
    saveSyncState({ ...loadSyncState(), forced: [H] });
    expect(await syncOnce(remote, opts)).toEqual({ kind: "synced", wroteLocal: true });
    expect(remote.row!.doc.keys[H]).toBe("[]");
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

describe("toRemoteDoc", () => {
  it("passes a readable row through", () => {
    expect(toRemoteDoc({ format: 1, keys: { [T]: "2027-03-13" } })).toEqual({ format: 1, keys: { [T]: "2027-03-13" } });
  });

  it("keeps the format number of a row it can't read, so a newer one is never written over", async () => {
    expect(toRemoteDoc({ format: 2, keys: ["reshaped"] }).format).toBe(2);
    const remote = fakeRemote({ doc: toRemoteDoc({ format: 2, entries: {} }), version: 1 });
    localStorage.setItem(T, "2027-03-13");
    expect(await syncOnce(remote, opts)).toEqual({ kind: "outdated" });
    expect(remote.saves).toBe(0);
  });

  it("treats anything else as an empty row", () => {
    for (const raw of [null, {}, "x", { format: 1, keys: [] }, { format: "1", keys: {} }]) {
      expect(toRemoteDoc(raw)).toEqual({ format: 1, keys: {} });
    }
  });
});

describe("clearLocalProgress", () => {
  it("removes progress and the half-finished set, and leaves the theme", () => {
    [H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].forEach((key) => localStorage.setItem(key, "x"));
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    // The test builder's choices, the test-day checklist and the kept graph are the student's too
    localStorage.setItem("repsat:v1:builder", "{}");
    localStorage.setItem("repsat:v1:sat-days", "{}");
    sessionStorage.setItem("repsat:v1:graph", "{}");
    clearLocalProgress();
    expect([localStorage.getItem("repsat:v1:builder"), localStorage.getItem("repsat:v1:sat-days"), sessionStorage.getItem("repsat:v1:graph")]).toEqual([null, null, null]);
    expect([H, M, A, D, P, T, ACTIVE_RUN_STORAGE_KEY].map((key) => localStorage.getItem(key))).toEqual(Array(7).fill(null));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
