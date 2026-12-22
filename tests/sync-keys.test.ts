import { describe, expect, it } from "vitest";
import {
  ACTIVITY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "../src/storage/storage-schema";
import { isValidValue, readLocalBundle, toStored, toSynced } from "../src/sync/keys";
import { validRun } from "./sync-helpers";

describe("synced keys", () => {
  it("accepts what the app stores", () => {
    expect(isValidValue(TEST_DATE_STORAGE_KEY, "2027-03-13")).toBe(true);
    expect(isValidValue(ACTIVITY_STORAGE_KEY, '{"2026-12-20":3}')).toBe(true);
    expect(isValidValue(RUN_HISTORY_STORAGE_KEY, JSON.stringify([validRun("r1", 1000)]))).toBe(true);
    expect(isValidValue(PRACTICE_TESTS_STORAGE_KEY, "[]")).toBe(true);
  });

  it("rejects values a loader would wipe or misread", () => {
    expect(isValidValue(TEST_DATE_STORAGE_KEY, '"2027-03-13"')).toBe(false);
    expect(isValidValue(TEST_DATE_STORAGE_KEY, "soon")).toBe(false);
    // One bad record fails the list: the history loader would wipe all of it
    expect(isValidValue(RUN_HISTORY_STORAGE_KEY, '[{"runId":"x"}]')).toBe(false);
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
});
