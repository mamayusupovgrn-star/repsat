import { describe, expect, it } from "vitest";
import { SAT_TEST_DATES } from "../src/config/sat-dates";

describe("SAT test dates", () => {
  // A reminder, not a bug: fails 90 days before the list runs out so the next season gets added in time
  it("lists a test date at least 90 days ahead (add College Board's next dates to config/sat-dates.ts)", () => {
    const last = new Date(`${SAT_TEST_DATES[SAT_TEST_DATES.length - 1].date}T08:00`);
    const daysLeft = (last.getTime() - Date.now()) / 86_400_000;
    expect(daysLeft).toBeGreaterThanOrEqual(90);
  });
});
