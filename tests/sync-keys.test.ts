import { describe, expect, it } from "vitest";
import {
  ACTIVITY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  TOPIC_ANSWERS_STORAGE_KEY,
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

  it("keeps an answer that wasn't checked yet on its device, so that it is graded once", () => {
    const checked = { answer: "A", checked: true, seconds: 5, at: 10 };
    const open = { answer: "B", checked: false, seconds: 5, at: 20 };
    const stored = JSON.stringify({ q1: checked, q2: open, q3: { at: 5 } });
    expect(JSON.parse(toSynced(TOPIC_ANSWERS_STORAGE_KEY, stored)!)).toEqual({ q1: checked, q3: { at: 5 } });
    expect(JSON.parse(toStored(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify({ q4: checked }), stored)!)).toEqual({ q4: checked, q2: open });
    // A newer answer from another device replaces it
    const newer = { ...checked, at: 30 };
    expect(JSON.parse(toStored(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify({ q2: newer }), stored)!)).toEqual({ q2: newer });
    const plain = JSON.stringify({ q1: checked });
    expect(toSynced(TOPIC_ANSWERS_STORAGE_KEY, plain)).toBe(plain);
  });

  it("does the same in a mistake review, unless another device moved the question on", () => {
    const entry = { box: 1, dueOn: "2026-12-20", addedOn: "2026-12-01" };
    const given = { answer: "A", on: "2026-12-20" };
    const stored = JSON.stringify({ q1: { ...entry, given }, q2: { ...entry, given }, q3: { ...entry, given } });
    expect(JSON.parse(toSynced(MISTAKES_STORAGE_KEY, stored)!)).toEqual({ q1: entry, q2: entry, q3: entry });
    const moved = { ...entry, box: 2, dueOn: "2026-12-23" };
    expect(JSON.parse(toStored(MISTAKES_STORAGE_KEY, JSON.stringify({ q1: entry, q2: moved }), stored)!)).toEqual({ q1: { ...entry, given }, q2: moved });
  });

  it("reads only valid local values", () => {
    localStorage.setItem(TEST_DATE_STORAGE_KEY, "2027-03-13");
    localStorage.setItem(MISTAKES_STORAGE_KEY, "broken");
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(readLocalBundle()).toEqual({ [TEST_DATE_STORAGE_KEY]: "2027-03-13" });
  });
});
