import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { POOL_TOPICS } from "../src/data/pool";
import type { DifficultyLevel } from "../src/data/schemas/question-schema";
import { addDays, toIsoDay } from "../src/progress/dates";
import { buildTopicMap, type DatedAnswer } from "../src/progress/stats";
import { TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";

const TODAY = "2026-12-28";

/** So many answers of one level on one day, the first of them right */
const some = (difficulty: DifficultyLevel, day: string, right: number, of: number): DatedAnswer[] =>
  Array.from({ length: of }, (_, i) => ({ questionId: `${difficulty}-${day}-${i}`, section: "math", domain: "Algebra", difficulty, correct: i < right, day }));
const algebra = (answers: DatedAnswer[]) => buildTopicMap([], {}, answers, TODAY)[0];

describe("a topic's change lately", () => {
  const before = "2026-12-14";
  const lately = "2026-12-15"; // the first of the last 14 days

  it("compares the last two weeks with the time before", () => {
    expect(algebra([...some("easy", before, 20, 40), ...some("easy", lately, 32, 40)]).change).toBe(30);
    expect(algebra([...some("easy", before, 32, 40), ...some("easy", lately, 20, 40)]).change).toBe(-30);
  });

  it("does not fall because harder questions were practiced", () => {
    const answers = [...some("easy", before, 36, 40), ...some("hard", before, 5, 10), ...some("easy", lately, 9, 10), ...some("hard", lately, 20, 40)];
    expect(algebra(answers).change).toBe(0);
  });

  it("is none when the difference could be luck", () => {
    expect(algebra([...some("easy", before, 6, 10), ...some("easy", lately, 8, 10)]).change).toBe(0);
  });

  it("is not told from a few answers, or when all of them are new", () => {
    expect(algebra([...some("easy", before, 1, 5), ...some("easy", lately, 30, 30)]).change).toBe(0);
    expect(algebra(some("easy", lately, 30, 40)).change).toBe(0);
  });
});

describe("the topic map on Progress", () => {
  const practice = (domain: string, level: DifficultyLevel, right: number, of: number, day = toIsoDay(new Date())) => {
    const saved = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY) ?? "{}");
    const questions = POOL_TOPICS.filter((t) => t.domain === domain)
      .flatMap((t) => t.questions)
      .filter((q) => q.difficulty === level && q.type === "mcq" && !saved[q.id])
      .slice(0, of);
    questions.forEach((q, i) => {
      const key = q.type === "mcq" ? q.correctAnswer : "";
      saved[q.id] = { answer: i < right ? key : key === "A" ? "B" : "A", checked: true, seconds: 9, at: new Date(`${day}T12:00:00`).getTime() };
    });
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
  };
  const math = () => within(screen.getByRole("region", { name: "Math topics" }));
  const row = (domain: string) => math().getByRole("link", { name: domain }).closest("tr")!;
  const cells = (domain: string) => within(row(domain)).getAllByRole("cell").map((cell) => cell.textContent);
  const show = () =>
    render(
      <MemoryRouter initialEntries={["/progress"]}>
        <App />
      </MemoryRouter>,
    );

  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("shows each topic by difficulty, the weakest first and the untried ones last", () => {
    practice("Algebra", "easy", 4, 5);
    practice("Algebra", "hard", 1, 2);
    practice("Geometry and Trigonometry", "easy", 1, 4);
    show();
    expect(math().getAllByRole("columnheader").map((head) => head.textContent)).toEqual(["Topic", "Easy", "Medium", "Hard"]);
    expect(math().getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Geometry and Trigonometry",
      "Algebra",
      "Advanced Math",
      "Problem-Solving and Data Analysis",
    ]);
    // Two answers are too few for a percentage
    expect(cells("Algebra")).toEqual(["80%", "–not tried yet", "1/2"]);
    expect(within(row("Algebra")).getByTitle("4 of 5 right")).toHaveTextContent("80%");
    expect(row("Algebra")).toHaveTextContent("5 of 7 right");
    expect(row("Advanced Math")).toHaveTextContent("Not tried yet");
    // Told once, and the old list by difficulty is gone
    expect(screen.queryByRole("heading", { name: "By difficulty" })).toBeNull();
  });

  it("says how a topic went lately, and how much was right when nothing changed", () => {
    const long = addDays(toIsoDay(new Date()), -20);
    practice("Algebra", "easy", 8, 20, long);
    practice("Algebra", "easy", 18, 20);
    practice("Advanced Math", "easy", 14, 20, long);
    practice("Advanced Math", "easy", 14, 20);
    show();
    expect(row("Algebra")).toHaveTextContent("Up 50 points lately");
    expect(row("Advanced Math")).toHaveTextContent("28 of 40 right");
    expect(screen.getByText(/last two weeks/)).toBeInTheDocument();
  });
});
