import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { SAT_TEST_DATES, upcomingTestDates } from "../src/config/sat-dates";
import { HomePage } from "../src/pages/HomePage";

describe("SAT test dates", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("keeps only the dates still ahead", () => {
    const first = SAT_TEST_DATES[0].date;
    expect(upcomingTestDates(new Date(`${first}T07:00`))[0].date).toBe(first);
    expect(upcomingTestDates(new Date(`${first}T09:00`))[0].date).not.toBe(first);
  });

  it("drops the homepage planner and its menu link once every date has passed", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2099-01-01T12:00"));
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("heading", { name: /Plan your/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Plan" })).toBeNull();
  });

  // A reminder, not a bug: fails 90 days before the list runs out so the next season gets added in time
  it("lists a test date at least 90 days ahead (add College Board's next dates to config/sat-dates.ts)", () => {
    const last = new Date(`${SAT_TEST_DATES[SAT_TEST_DATES.length - 1].date}T08:00`);
    const daysLeft = (last.getTime() - Date.now()) / 86_400_000;
    expect(daysLeft).toBeGreaterThanOrEqual(90);
  });
});
