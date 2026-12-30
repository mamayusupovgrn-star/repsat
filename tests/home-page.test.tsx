import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { lessonName } from "../src/config/pages";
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

  it("links every skill straight to its questions, and to its lesson", () => {
    // Ten Math skills were behind "All 19 math skills", and no lesson was linked from here at all
    renderHome();
    const skills = screen.getByRole("region", { name: "Choose a skill" });
    expect(CATALOG_TOPICS).toHaveLength(29);
    for (const topic of CATALOG_TOPICS) {
      // The short name where the full one would take three lines of a column
      expect(within(skills).getByRole("link", { name: lessonName(topic) })).toHaveAttribute("href", `/practice/topic/${topic.slug}`);
      expect(within(skills).getByRole("link", { name: `Lesson: ${lessonName(topic)}` })).toHaveAttribute("href", `/lessons/${topic.slug}`);
    }
    for (const section of ["Reading and Writing", "Math"]) expect(within(skills).getByRole("heading", { level: 3, name: section })).toBeInTheDocument();
    // By the name shown: the short names stand where the long ones would, so the files' order reads as no order
    for (const list of within(skills).getAllByRole("list")) {
      const names = within(list).getAllByRole("link").filter((link) => link.textContent !== "Lesson").map((link) => link.textContent!);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    }
    expect(skills).toHaveTextContent(`${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} original questions`);
  });

  it("shows no pictures of the app and no practice question", () => {
    const { container } = renderHome();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});
