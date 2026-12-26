import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StreakCard } from "../src/components/today/StreakCard";

/** Saturday December 26: practiced Tuesday to Friday */
const LOG = { "2026-12-22": 3, "2026-12-23": 1, "2026-12-24": 12, "2026-12-25": 2 };

const days = (log: Record<string, number>, today = "2026-12-26") => {
  render(<StreakCard log={log} today={today} current={4} longest={9} />);
  return within(screen.getByRole("list", { name: "This week" })).getAllByRole("listitem");
};
const fill = (day: HTMLElement) => {
  const liquid = day.querySelector<HTMLElement>(".a-liquid");
  return liquid ? Number(liquid.style.getPropertyValue("--fill")) : null;
};

describe("the week on Today", () => {
  it("has one tank a day, full on the days practiced and empty on the others", () => {
    const week = days(LOG);
    expect(week).toHaveLength(7);
    for (const day of week.slice(1, 5)) expect(fill(day)).toBeGreaterThan(0.8);
    expect(fill(week[0])).toBeNull();
    expect(fill(week[6])).toBeNull();
  });

  it("leaves a little in today's tank until something is practiced, then fills it", () => {
    const before = fill(days(LOG)[5]);
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThan(0.2);
    document.body.innerHTML = "";
    expect(fill(days({ ...LOG, "2026-12-26": 1 })[5])).toBeGreaterThan(0.8);
  });

  it("says each day in words, since the liquid can't be heard", () => {
    const said = days(LOG).map((day) => day.querySelector(".sr-only")?.textContent);
    expect(said).toEqual([
      "Monday, not practiced",
      "Tuesday, practiced",
      "Wednesday, practiced",
      "Thursday, practiced",
      "Friday, practiced",
      "Saturday, today, not practiced yet",
      "Sunday, still to come",
    ]);
  });
});
