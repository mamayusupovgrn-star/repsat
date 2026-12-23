import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { planReps } from "../src/components/landing/planReps";
import { CATALOG_TOPICS, TOTAL_QUESTION_COUNT } from "../src/data/catalog";
import { POOL_TOPICS } from "../src/data/pool";
import { getAllSectionQuestions, getQuestionBank } from "../src/data/questions";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function renderHome() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );
}

describe("planReps", () => {
  it("counts the time and questions left before an 8am test", () => {
    const plan = planReps("2027-03-06", 15, new Date(2027, 2, 1, 6, 30), 870);
    expect(plan).toMatchObject({ days: 5, hours: 1, minutes: 30, total: 75, sets: 8, coversPool: false, coverage: 9 });
  });

  it("says when the whole pool gets done if there is time", () => {
    const now = new Date(2027, 0, 1, 8);
    const plan = planReps("2027-03-06", 40, now, 870);
    expect(plan.coversPool).toBe(true);
    // 870 / 40 = 21.75, so the 22nd day
    expect(plan.finishOn).toEqual(new Date(2027, 0, 23, 8));
  });

  it("never goes negative after test day", () => {
    const plan = planReps("2027-03-06", 15, new Date(2027, 2, 7), 870);
    expect(plan).toMatchObject({ days: 0, hours: 0, minutes: 0, total: 0, sets: 0 });
  });
});

describe("Homepage", () => {
  it("shows the marketing page at / without the app's sidebar", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 1, name: /Miss it once\.\s+Nail it three times\./ })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Primary" })).toBeNull();
    const starts = screen.getAllByRole("link", { name: "Start practicing free" });
    expect(starts.length).toBeGreaterThan(0);
    for (const link of starts) expect(link).toHaveAttribute("href", "/app");
  });

  it("shows no screenshots of the app", () => {
    const { container } = renderHome();
    expect(container.querySelectorAll("img, picture")).toHaveLength(0);
  });

  it("sends the ball up the steps again when you miss one", () => {
    const { container } = renderHome();
    const before = container.querySelector(".l-climb-x");
    fireEvent.click(screen.getByRole("button", { name: "Miss one" }));
    // A new element is what restarts the animation
    expect(container.querySelector(".l-climb-x")).not.toBe(before);
  });

  it("draws one square per question, and names the skill behind the one you point at", () => {
    const { container } = renderHome();
    const squares = container.querySelectorAll<HTMLElement>(".l-wall i");
    expect(squares).toHaveLength(TOTAL_QUESTION_COUNT);

    const first = CATALOG_TOPICS.filter((t) => t.section === "rw")[0];
    fireEvent.pointerOver(squares[0]);
    const link = screen.getByRole("link", { name: `${first.skill}: ${first.count} questions` });
    expect(link).toHaveAttribute("href", `/practice/topic/${first.slug}`);
    // Every square of that skill answers together, and only those
    expect(container.querySelectorAll(".l-wall i.hot")).toHaveLength(first.count);
    expect(squares[first.count]).not.toHaveClass("hot");

    // The last squares are the fixed modules, which have no single skill
    fireEvent.pointerOver(squares[TOTAL_QUESTION_COUNT - 1]);
    expect(screen.getByRole("link", { name: "Timed modules: 151 questions" })).toHaveAttribute("href", "/practice");
    expect(squares[0]).not.toHaveClass("hot");
  });

  it("keeps every heading plain text, with nothing that can cover or hide a word", () => {
    renderHome();
    const headings = within(screen.getByRole("main")).getAllByRole("heading");
    expect(headings.length).toBeGreaterThan(8);
    for (const heading of headings) expect(heading.childElementCount, heading.textContent!).toBe(0);
  });

  it("uses the real question and skill counts", () => {
    renderHome();
    const pool = POOL_TOPICS.reduce((sum, topic) => sum + topic.questions.length, 0);
    const total =
      pool +
      getAllSectionQuestions("rw").length +
      getAllSectionQuestions("math").length +
      getQuestionBank("intro").questions.length;
    expect(screen.getByRole("heading", { name: new RegExp(`${total.toLocaleString("en-US")} questions`) })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: `Pick from ${POOL_TOPICS.length} skills` })).toBeInTheDocument();
  });

  it("plans reps from the SAT dates and updates with the daily target", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 2, 1, 6, 30));
    renderHome();

    const date = screen.getByRole("combobox", { name: "Your SAT date" });
    expect(within(date).getAllByRole("option")[0]).toHaveValue("2027-03-06");
    expect(screen.getByTestId("plan-total")).toHaveTextContent("75");

    fireEvent.change(screen.getByRole("slider", { name: /Questions a day/ }), { target: { value: "20" } });
    expect(screen.getByTestId("plan-total")).toHaveTextContent("100");
  });

  it("links every footer topic to its practice page", () => {
    renderHome();
    const footer = screen.getByRole("contentinfo");
    const topic = POOL_TOPICS.find((t) => t.skill === "Words in Context")!;
    expect(within(footer).getByRole("link", { name: "Words in Context" })).toHaveAttribute(
      "href",
      `/practice/topic/${topic.slug}`,
    );
  });

  it("keeps Today at /app", () => {
    render(
      <MemoryRouter initialEntries={["/app"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
  });
});
