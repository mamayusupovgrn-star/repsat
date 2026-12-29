import { beforeEach, describe, expect, it } from "vitest";
import { runs } from "./sync-helpers";
import { createBackup, readBackup, restoreBackup } from "../src/storage/backup";
import * as schema from "../src/storage/storage-schema";
import {
  ACTIVITY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "../src/storage/storage-schema";

describe("progress backup", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips every saved key and ignores other sites' data", () => {
    localStorage.setItem(MISTAKES_STORAGE_KEY, '{"RW-0037":{"misses":1}}');
    localStorage.setItem(ACTIVITY_STORAGE_KEY, '{"2026-12-20":3}');
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    localStorage.setItem("unrelated", "keep out");
    const file = createBackup(new Date("2026-12-21T10:00:00Z"));
    expect(file).not.toContain("keep out");

    localStorage.clear();
    localStorage.setItem(RUN_HISTORY_STORAGE_KEY, '{"runs":[]}');
    const parsed = readBackup(file);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.backup.exportedAt).toBe("2026-12-21T10:00:00.000Z");
    restoreBackup(parsed.backup);

    expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBe('{"RW-0037":{"misses":1}}');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    // A restore replaces progress: keys the backup lacks are cleared
    expect(localStorage.getItem(RUN_HISTORY_STORAGE_KEY)).toBeNull();
  });

  it("restores a backup that holds a test date", () => {
    // The date is saved as plain text (2027-03-13), not JSON
    localStorage.setItem(TEST_DATE_STORAGE_KEY, "2027-03-13");
    const parsed = readBackup(createBackup());
    if (!parsed.ok) throw new Error(parsed.error);
    localStorage.clear();
    restoreBackup(parsed.backup);
    expect(localStorage.getItem(TEST_DATE_STORAGE_KEY)).toBe("2027-03-13");

    const bad = JSON.stringify({ app: "repset", version: 1, exportedAt: "x", data: { [TEST_DATE_STORAGE_KEY]: "soon" } });
    expect(readBackup(bad).ok).toBe(false);
  });

  it("rejects a file whose progress the app could not read, before anything is replaced", () => {
    const file = (data: Record<string, string>) => JSON.stringify({ app: "repset", version: 1, exportedAt: "x", data });
    // Valid JSON in the wrong shape: restoring it would leave no history, here and on the account
    expect(readBackup(file({ [RUN_HISTORY_STORAGE_KEY]: '{"runs":[]}' }))).toEqual({ ok: false, error: "This backup is damaged." });
    expect(readBackup(file({ [RUN_HISTORY_STORAGE_KEY]: '[{"runId":"half a record"}]' })).ok).toBe(false);
    expect(readBackup(file({ [MISTAKES_STORAGE_KEY]: "[]" })).ok).toBe(false);
    expect(readBackup(file({ [RUN_HISTORY_STORAGE_KEY]: runs(["r1", 10]), [MISTAKES_STORAGE_KEY]: "{}" })).ok).toBe(true);
  });

  it("backs up every storage key the app defines, but the switch of the answer count", () => {
    const keys = Object.entries(schema).filter(([name]) => name.endsWith("_STORAGE_KEY") && name !== "COUNT_STORAGE_KEY");
    localStorage.setItem(schema.COUNT_STORAGE_KEY, "off");
    keys.forEach(([, key], i) => localStorage.setItem(key as string, key === schema.THEME_STORAGE_KEY ? "dark" : `{"n":${i}}`));
    const data = JSON.parse(createBackup()).data;
    expect(Object.keys(data).sort()).toEqual(keys.map(([, key]) => key).sort());
  });

  it("leaves the answer count off when a backup is restored", () => {
    const parsed = readBackup(createBackup());
    localStorage.setItem(schema.COUNT_STORAGE_KEY, "off");
    if (parsed.ok) restoreBackup(parsed.backup);
    expect(localStorage.getItem(schema.COUNT_STORAGE_KEY)).toBe("off");
  });

  it.each([
    ["not JSON", "hello"],
    ["another app's file", JSON.stringify({ app: "other", version: 1, data: {} })],
    ["a newer format", JSON.stringify({ app: "repset", version: 2, exportedAt: "x", data: {} })],
    ["an unknown key", JSON.stringify({ app: "repset", version: 1, exportedAt: "x", data: { "repsat:v1:evil": "{}" } })],
    ["a broken value", JSON.stringify({ app: "repset", version: 1, exportedAt: "x", data: { [MISTAKES_STORAGE_KEY]: "{oops" } })],
    ["a bad theme", JSON.stringify({ app: "repset", version: 1, exportedAt: "x", data: { [THEME_STORAGE_KEY]: "neon" } })],
  ])("rejects %s and leaves progress alone", (_label, text) => {
    localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
    expect(readBackup(text).ok).toBe(false);
    expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBe("{}");
  });
});
