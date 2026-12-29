import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { CATALOG_TOPICS, TOTAL_QUESTION_COUNT } from "../src/data/catalog";

function renderHome() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );
}

describe("homepage", () => {
  afterEach(cleanup);

  it("says what the site is and starts practice in one step", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 1, name: "SAT practice, one question at a time." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start practicing" })).toHaveAttribute("href", "/app");
  });

  it("carries the same menu as the rest of the site, with nothing marked as the current page", () => {
    renderHome();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual(["Today", "Practice", "Mistakes", "Progress"]);
    expect(within(nav).queryByRole("link", { current: "page" })).toBeNull();
  });

  it("explains when a missed question really comes back", () => {
    renderHome();
    // The queue's own rule (progress/mistakes.ts): due the next day or, when that one has a test, the day after it, then 3 and 7 days later
    expect(screen.getAllByRole("heading", { level: 3 }).slice(0, 3).map((h) => h.textContent)).toEqual([
      "In a day or two",
      "3 days later",
      "7 days after that",
    ]);
  });

  it("links skills straight to their questions and the rest to Practice", () => {
    renderHome();
    const skills = screen.getByRole("region", { name: "Choose a skill" });
    for (const topic of CATALOG_TOPICS.filter((t) => t.section === "rw")) {
      expect(within(skills).getByRole("link", { name: topic.skill })).toHaveAttribute("href", `/practice/topic/${topic.slug}`);
    }
    const math = CATALOG_TOPICS.filter((t) => t.section === "math");
    expect(within(skills).getByRole("link", { name: `All ${math.length} math skills` })).toHaveAttribute("href", "/practice");
    expect(skills).toHaveTextContent(`${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} original questions`);
  });

  it("shows no pictures of the app and no practice question", () => {
    const { container } = renderHome();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});
