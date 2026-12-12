import { describe, expect, it } from "vitest";
import { addDays, toIsoDay } from "../src/progress/dates";
import { buildActivityWeeks, computeStreak, loadActivity, recordActivity } from "../src/progress/activity";

describe("local dates", () => {
  it("adds calendar days across month ends", () => {
    expect(addDays("2027-01-31", 1)).toBe("2027-02-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(addDays("2027-03-27", 2)).toBe("2027-03-29");
  });

  it("formats the local day", () => {
    expect(toIsoDay(new Date(2027, 0, 5, 23, 30))).toBe("2027-01-05");
  });
});

describe("computeStreak", () => {
  it("counts today and the days before", () => {
    const log = { "2027-01-11": 4, "2027-01-12": 1, "2027-01-13": 22 };
    expect(computeStreak(log, "2027-01-13").current).toBe(3);
  });

  it("does not break when today has no practice yet", () => {
    const log = { "2027-01-11": 4, "2027-01-12": 1 };
    expect(computeStreak(log, "2027-01-13").current).toBe(2);
  });

  it("is 0 after a missed day", () => {
    expect(computeStreak({ "2027-01-11": 4 }, "2027-01-13").current).toBe(0);
  });

  it("finds the longest run anywhere in the log", () => {
    const log = { "2026-12-01": 1, "2026-12-02": 1, "2026-12-03": 1, "2026-12-04": 1, "2027-01-12": 1, "2027-01-13": 1 };
    expect(computeStreak(log, "2027-01-13")).toEqual({ current: 2, longest: 4 });
  });

  it("ignores days with a zero count", () => {
    expect(computeStreak({ "2027-01-12": 0, "2027-01-13": 0 }, "2027-01-13")).toEqual({ current: 0, longest: 0 });
  });
});

describe("buildActivityWeeks", () => {
  it("returns Monday-first columns ending with this week", () => {
    const weeks = buildActivityWeeks({ "2027-01-12": 9 }, "2027-01-13", 12);
    expect(weeks).toHaveLength(12);
    weeks.forEach((week) => expect(week).toHaveLength(7));
    const last = weeks[11];
    expect(last[0].day).toBe("2027-01-11");
    expect(last[1]).toEqual({ day: "2027-01-12", count: 9, future: false });
    expect(last[2]).toEqual({ day: "2027-01-13", count: 0, future: false });
    expect(last[3].future).toBe(true);
    expect(last[6]).toEqual({ day: "2027-01-17", count: 0, future: true });
    expect(weeks[0][0].day).toBe("2026-10-26");
  });
});

describe("activity storage", () => {
  it("treats bad JSON as empty", () => {
    localStorage.setItem("repsat:v1:activity", "{bad");
    expect(loadActivity()).toEqual({});
  });

  it("drops entries that are not counts", () => {
    localStorage.setItem("repsat:v1:activity", JSON.stringify({ "2027-01-01": 3, "2027-01-02": "x", nope: 2 }));
    expect(loadActivity()).toEqual({ "2027-01-01": 3 });
  });

  it("adds counts recorded on the same day", () => {
    recordActivity("2027-01-13", 1);
    recordActivity("2027-01-13", 22);
    expect(loadActivity()).toEqual({ "2027-01-13": 23 });
  });
});
