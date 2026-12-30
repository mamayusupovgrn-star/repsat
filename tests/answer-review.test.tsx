import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { explanationParts } from "../src/components/exam/Explanation";
import { ModuleSummaryScreen } from "../src/components/summary/ModuleSummaryScreen";
import { POOL_TOPICS } from "../src/data/pool";
import { getQuestionBank } from "../src/data/questions";
import { scoreCompletedRun } from "../src/engine/scoring-engine";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, loadMistakes } from "../src/progress/mistakes";
import { MistakeReviewPage } from "../src/pages/MistakeReviewPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const WRONG_PICK = { A: "B", B: "A", C: "A", D: "A" } as const;

/** A finished module: every answer right, except the wrong and the skipped question numbers */
function finished(runType: "rw" | "math", { wrong = [], skipped = [], flagged = [] }: Record<string, number[]> = {}) {
  const bank = getQuestionBank(runType);
  const attempts = Object.fromEntries(
    bank.questions.map((q, i) => {
      const right = q.type === "mcq" ? q.correctAnswer : (q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);
      const miss = q.type === "mcq" ? WRONG_PICK[q.correctAnswer] : "9999";
      const answer = skipped.includes(i + 1) ? null : wrong.includes(i + 1) ? miss : right;
      return [q.id, { answer, flagged: flagged.includes(i + 1) }];
    }),
  );
  const result = scoreCompletedRun({
    bank,
    timingMode: "untimed",
    attempts,
    startedAtEpochMs: 0,
    submittedAtEpochMs: 60_000,
    expiredByTimer: false,
  });
  const screenOf = (
    <ModuleSummaryScreen
      result={result}
      questions={bank.questions}
      onOneMoreRun={() => {}}
      onStart={() => {}}
    />
  );
  return { questions: bank.questions, screenOf };
}

function show(...args: Parameters<typeof finished>) {
  const { questions, screenOf } = finished(...args);
  render(<MemoryRouter>{screenOf}</MemoryRouter>);
  return questions;
}

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const review = (number: number, total = 27) => screen.getByRole("dialog", { name: `Question ${number} of ${total}` });

describe("the map of answers on the results page", () => {
  it("shows every question once, with how it went and what was marked", () => {
    show("rw", { wrong: [2], skipped: [3], flagged: [1] });
    const map = screen.getByRole("list", { name: "Your answers" });
    expect(within(map).getAllByRole("button")).toHaveLength(27);
    expect(within(map).getByRole("button", { name: "Question 1, Correct, Marked for review" })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: "Question 2, Incorrect" })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: "Question 3, Skipped" })).toBeInTheDocument();
    expect(screen.getByText("Right 25")).toBeInTheDocument();
    expect(screen.getByText("Wrong 1")).toBeInTheDocument();
    expect(screen.getByText("Skipped 1")).toBeInTheDocument();
  });

  it("offers the mistakes right under the score, before the numbers and the map", () => {
    show("rw", { wrong: [2, 9] });
    const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const score = screen.getByRole("region", { name: "Practice test complete" });
    const start = within(score).getByRole("button", { name: "Review 2 mistakes" });
    expect(screen.getAllByRole("button", { name: /^Review \d+ mistakes?$/ })).toHaveLength(1);
    expect(after(screen.getByText("Estimated SAT Reading and Writing score"), start)).toBe(true);
    expect(after(start, screen.getByText("Time spent"))).toBe(true);
    // The small print about the estimate waits under the numbers
    expect(after(screen.getByText("Time spent"), screen.getByText(/^Estimated from how many you got right/))).toBe(true);
    expect(within(screen.getByRole("region", { name: "Your answers" })).getByRole("button", { name: "Review all" })).toBeInTheDocument();
    // Nothing without a next step stands before the next steps
    expect(screen.queryByText("Tools used")).toBeNull();
    fireEvent.click(start);
    expect(review(2)).toBeInTheDocument();
  });

  it("has no mistakes to go through after a perfect module", () => {
    show("rw");
    expect(screen.queryByRole("button", { name: /mistake/i })).toBeNull();
    press("Review all");
    expect(within(review(1)).queryByRole("group", { name: "Questions to review" })).toBeNull();
  });
});

describe("looking through all the questions", () => {
  it("opens the pressed question with both answers and the reason, and gives the focus back", () => {
    const questions = show("rw", { wrong: [2] });
    const tile = screen.getByRole("button", { name: "Question 2, Incorrect" });
    fireEvent.click(tile);
    const page = within(review(2));
    expect(page.getByText("Incorrect")).toBeInTheDocument();
    expect(page.getByText("Your answer")).toBeInTheDocument();
    expect(page.getByText("Correct answer")).toBeInTheDocument();
    expect(page.getAllByRole("radio")).toHaveLength(4);
    for (const part of explanationParts(questions[1].explanation)) expect(page.getByText(part)).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("hidden");

    fireEvent.click(page.getByRole("button", { name: "Next" }));
    fireEvent.click(within(review(3)).getByRole("button", { name: "Back" }));
    fireEvent.click(within(review(2)).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(tile).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("moves through the map in the bottom bar; Escape closes the map first, then the review", () => {
    show("rw", { wrong: [2] });
    press("Review all");
    fireEvent.click(within(review(1)).getByRole("button", { name: "Question 1 of 27" }));
    const map = within(review(1)).getByRole("list", { name: "Questions" });
    fireEvent.click(within(map).getByRole("button", { name: "Question 9, Correct" }));
    expect(within(review(9)).queryByRole("list", { name: "Questions" })).toBeNull();

    fireEvent.click(within(review(9)).getByRole("button", { name: "Question 9 of 27" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(within(review(9)).queryByRole("list", { name: "Questions" })).toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("zooms a figure; Escape closes the zoom and leaves the review open", () => {
    show("math", { wrong: [19] });
    press("Question 19, Incorrect");
    const zoom = within(review(19, 22)).getByRole("button", { name: "Zoom diagram" });
    fireEvent.click(zoom);
    expect(screen.getAllByRole("dialog")).toHaveLength(2);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(review(19, 22)).toBeInTheDocument();
    expect(zoom).toHaveFocus();
  });

  it("ends with Done after the last question", () => {
    show("rw");
    press("Question 27, Correct");
    expect(within(review(27)).queryByRole("button", { name: "Next" })).toBeNull();
    press("Done");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("the Back button of the phone or the browser", () => {
  /** The results, opened from the Progress page */
  async function open() {
    const { questions, screenOf } = finished("rw", { wrong: [2] });
    addMistakes([questions[1].id], toIsoDay(new Date()));
    const router = createMemoryRouter(
      [
        { path: "/progress", element: <p>Progress page</p> },
        { path: "/review/1", element: screenOf },
        { path: "/mistakes/review", element: <p>Practice page</p> },
      ],
      { initialEntries: ["/progress", "/review/1?from=progress"] },
    );
    await act(async () => void render(<RouterProvider router={router} />));
    const click = (name: string) => act(async () => press(name));
    return { router, click, back: () => act(async () => void (await router.navigate(-1))) };
  }

  it("closes the review and stays on the results, at the same place", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { router, click, back } = await open();
    vi.spyOn(window, "scrollY", "get").mockReturnValue(640);
    await click("Question 2, Incorrect");
    expect(review(2)).toBeInTheDocument();
    await click("Next");

    await back();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(router.state.location).toMatchObject({ pathname: "/review/1", search: "?from=progress" });
    expect(screen.getByRole("button", { name: "Question 2, Incorrect" })).toHaveFocus();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 640, behavior: "instant" });

    await back();
    expect(screen.getByText("Progress page")).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("leaves nothing extra behind when the review is closed on the page, even when pressed twice", async () => {
    const { click, back } = await open();
    await click("Review all");
    const close = screen.getByRole("button", { name: "Close" });
    await act(async () => {
      fireEvent.click(close);
      fireEvent.click(close);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Review all" })).toBeInTheDocument();

    // And it opens and closes again
    await click("Review all");
    await click("Close");
    expect(screen.queryByRole("dialog")).toBeNull();
    await back();
    expect(screen.getByText("Progress page")).toBeInTheDocument();
  });

  it("goes from practicing the mistakes back to the results", async () => {
    const { back } = await open();
    await act(async () => press("Review 1 mistake"));
    await act(async () => press("Finish"));
    await act(async () => void fireEvent.click(screen.getByRole("link", { name: "Practice mistakes" })));
    expect(screen.getByText("Practice page")).toBeInTheDocument();
    await back();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Review all" })).toBeInTheDocument();
  });
});

describe("going through the mistakes", () => {
  it("starts the next mistake at its top", () => {
    show("rw", { wrong: [2, 9] });
    press("Review 2 mistakes");
    const main = document.querySelector<HTMLElement>(".v-review > .a-test-main")!;
    main.scrollTop = 300;
    press("Next mistake");
    expect(main.scrollTop).toBe(0);
  });

  it("shows only the missed ones, with the answer in words and the reason", () => {
    const questions = show("rw", { wrong: [2, 9], skipped: [5] });
    press("Review 3 mistakes");
    const right = (n: number) => (questions[n - 1] as { correctAnswer: "A" | "B" | "C" | "D" }).correctAnswer;
    expect(
      within(review(2)).getByRole("heading", { name: `You chose ${WRONG_PICK[right(2)]}. The answer is ${right(2)}.` }),
    ).toBeInTheDocument();
    expect(within(review(2)).getByText(/Mistake 1 of 3/)).toBeInTheDocument();
    for (const part of explanationParts(questions[1].explanation)) expect(within(review(2)).getByText(part)).toBeInTheDocument();
    // Every choice is there without asking: the reason names them by letter
    expect(within(review(2)).getAllByRole("radio")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Show all choices" })).toBeNull();

    press("Next mistake");
    expect(within(review(5)).getByRole("heading", { name: `You skipped this one. The answer is ${right(5)}.` })).toBeInTheDocument();
    expect(within(review(5)).getAllByRole("radio")).toHaveLength(4);
    press("Next mistake");
    expect(review(9)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next mistake" })).toBeNull();
  });

  it("puts the question before its reason, and the report after both", () => {
    const questions = show("rw", { wrong: [2] });
    press("Review 1 mistake");
    const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const verdict = within(review(2)).getByRole("heading", { level: 2 });
    const firstChoice = within(review(2)).getAllByRole("radio")[0];
    const lastChoice = within(review(2)).getAllByRole("radio")[3];
    const reason = within(review(2)).getByRole("heading", { level: 3, name: /^Why [A-D] is right$/ });
    const report = within(review(2)).getByRole("link", { name: /Report a problem/ });
    expect(after(verdict, firstChoice)).toBe(true);
    expect(after(lastChoice, reason)).toBe(true);
    expect(after(reason, report)).toBe(true);
    expect(within(review(2)).getByText(explanationParts(questions[1].explanation)[0])).toBeInTheDocument();
  });

  it("switches between all questions and mistakes without losing the place", () => {
    show("rw", { wrong: [2, 9] });
    press("Question 5, Correct");
    const pages = within(review(5)).getByRole("group", { name: "Questions to review" });
    fireEvent.click(within(pages).getByRole("button", { name: "Mistakes 2" }));
    expect(review(9)).toBeInTheDocument();
    fireEvent.click(within(pages).getByRole("button", { name: "All 27" }));
    expect(within(review(9)).getAllByRole("radio")).toHaveLength(4);
    press("Next");
    // Nothing missed after question 10: back to the last mistake
    fireEvent.click(within(pages).getByRole("button", { name: "Mistakes 2" }));
    expect(review(9)).toBeInTheDocument();
  });

  it("ends with a way to practice them, while they are due", () => {
    const questions = show("rw", { wrong: [2] });
    addMistakes([questions[1].id], toIsoDay(new Date()));
    press("Review 1 mistake");
    press("Finish");
    expect(screen.getByRole("heading", { name: "1 mistake reviewed" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Practice mistakes" })).toHaveAttribute("href", "/mistakes/review?section=rw");
    press("Back to results");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens the ones just reviewed when a pile of others is due", () => {
    const questions = show("rw", { wrong: [2] });
    const today = toIsoDay(new Date());
    addMistakes(POOL_TOPICS.flatMap((topic) => topic.questions.slice(0, 3).map(({ id }) => id)), addDays(today, -3));
    addMistakes([questions[1].id], today);
    press("Review 1 mistake");
    press("Finish");
    expect(screen.getByRole("link", { name: "Practice mistakes" })).toHaveAttribute("href", `/mistakes/review?id=${questions[1].id}`);
  });

  it("ends with practice only while they aren't due yet, as right after a test", () => {
    const questions = show("rw", { wrong: [2, 9] });
    const today = toIsoDay(new Date());
    addMistakes([questions[1].id, questions[8].id], today, addDays(today, 1));
    addMistakes([questions[4].id], today);
    press("Review 2 mistakes");
    press("Next mistake");
    press("Finish");
    expect(screen.getByText("Now try them again without looking. This is practice only, so their review days stay the same.")).toBeInTheDocument();
    const href = screen.getByRole("link", { name: "Practice mistakes" }).getAttribute("href")!;
    cleanup();

    const before = loadMistakes();
    render(<MemoryRouter initialEntries={[href]}><MistakeReviewPage /></MemoryRouter>);
    expect(screen.getByText("Mistakes practice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 1 of 2" })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf((questions[1] as { correctAnswer: string }).correctAnswer)]);
    press("Check");
    expect(screen.getByText("Practice only. Its review schedule stays the same.")).toBeInTheDocument();
    expect(loadMistakes()).toEqual(before);
  });

  it("offers no practice when none of them is a mistake any more", () => {
    show("rw", { wrong: [2] });
    press("Review 1 mistake");
    press("Finish");
    expect(screen.queryByRole("link", { name: "Practice mistakes" })).toBeNull();
  });

  it("says what was typed for a math answer without choices", () => {
    const errors = vi.spyOn(console, "error");
    const questions = show("math", { wrong: [3] });
    const typed = questions[2];
    if (typed.type !== "grid-in") throw new Error("Math question 3 should be typed");
    press("Review 1 mistake");
    expect(within(review(3, 22)).getByRole("heading", { level: 2 })).toHaveTextContent(/^You entered 9999\. The answer is /);
    fireEvent.click(screen.getByRole("button", { name: "All 22" }));
    expect(within(review(3, 22)).getByText("9999")).toBeInTheDocument();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
