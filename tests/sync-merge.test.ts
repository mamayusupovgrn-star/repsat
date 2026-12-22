import { describe, expect, it } from "vitest";
import {
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
} from "../src/storage/storage-schema";
import { fingerprint, reconcile } from "../src/sync/merge";
import { runs } from "./sync-helpers";

const H = RUN_HISTORY_STORAGE_KEY;
const A = ACTIVITY_STORAGE_KEY;
const M = MISTAKES_STORAGE_KEY;
const D = DAILY_STORAGE_KEY;
const T = TEST_DATE_STORAGE_KEY;
const P = PRACTICE_TESTS_STORAGE_KEY;

describe("reconcile", () => {
  it("takes the server's value when the device has not changed", () => {
    const old = '{"2026-12-20":3}';
    const next = '{"2026-12-20":3,"2026-12-21":5}';
    expect(reconcile({ local: { [A]: old }, remote: { [A]: next }, base: { [A]: fingerprint(old) }, forced: [] })[A]).toBe(next);
  });

  it("keeps the device's value when the server has not changed", () => {
    const old = "2027-03-13";
    const next = "2027-05-01";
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
    const out = JSON.parse(
      reconcile({ local: { [H]: runs(["a", 30], ["b", 10]) }, remote: { [H]: runs(["c", 20], ["b", 10]) }, base: {}, forced: [] })[H]!,
    );
    expect(out.map((r: { runId: string }) => r.runId)).toEqual(["a", "c", "b"]);
    const many = (p: string) => runs(...Array.from({ length: 40 }, (_, i) => [`${p}${i}`, i] as [string, number]));
    expect(JSON.parse(reconcile({ local: { [H]: many("l") }, remote: { [H]: many("r") }, base: {}, forced: [] })[H]!)).toHaveLength(50);
  });

  it("merges mistakes toward the earlier review", () => {
    const local = {
      q1: { box: 2, dueOn: "2026-12-25", addedOn: "2026-12-10" },
      q2: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-20" },
    };
    const remote = {
      q1: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-12" },
      q3: { box: 3, dueOn: "2026-12-30", addedOn: "2026-12-01" },
    };
    expect(
      JSON.parse(reconcile({ local: { [M]: JSON.stringify(local) }, remote: { [M]: JSON.stringify(remote) }, base: {}, forced: [] })[M]!),
    ).toEqual({ q1: { box: 1, dueOn: "2026-12-23", addedOn: "2026-12-10" }, q2: local.q2, q3: remote.q3 });
  });

  it("takes the larger count per day, the server's daily answer, and the device's test date", () => {
    const out = reconcile({
      local: {
        [A]: '{"2026-12-20":3,"2026-12-21":2}',
        [D]: '{"2026-12-20":{"questionId":"L","answer":"A","correct":true}}',
        [T]: "2027-05-01",
      },
      remote: { [A]: '{"2026-12-20":7}', [D]: '{"2026-12-20":{"questionId":"R","answer":"B","correct":false}}', [T]: "2027-03-13" },
      base: {},
      forced: [],
    });
    expect(JSON.parse(out[A]!)).toEqual({ "2026-12-20": 7, "2026-12-21": 2 });
    expect(JSON.parse(out[D]!)["2026-12-20"].questionId).toBe("R");
    expect(out[T]).toBe("2027-05-01");
  });

  it("keeps finished practice tests from both", () => {
    const t = (id: string, at: number) => ({
      id,
      sections: ["rw"],
      timingMode: "timed",
      startedAtEpochMs: at - 1,
      modules: {},
      completedAtEpochMs: at,
    });
    const out = JSON.parse(
      reconcile({ local: { [P]: JSON.stringify([t("a", 30)]) }, remote: { [P]: JSON.stringify([t("b", 40)]) }, base: {}, forced: [] })[P]!,
    );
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
});
