import { act, cleanup, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/sync/runtime";
import { resetSync, setSync } from "./sync-mock";

// A Math page also loads the calculator, which is hundreds of files here (one on the site): over a second the first time
configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

/** The app as a new visitor gets it: no question text on the device yet */
async function freshApp() {
  vi.resetModules();
  const { routes } = await import("../src/routes");
  await import("../src/App");
  const store = await import("../src/data/question-store");
  const questions = await import("../src/data/questions");
  const { POOL_TOPICS } = await import("../src/data/pool");
  const math = await import("../src/components/exam/katex");
  const open = (url: string) => {
    const router = createMemoryRouter(routes, { initialEntries: [url] });
    render(<RouterProvider router={router} />);
    return router;
  };
  return { ...store, ...questions, ...math, POOL_TOPICS, open };
}

type App = Awaited<ReturnType<typeof freshApp>>;
const loadedCount = (app: App) =>
  [...app.POOL_TOPICS.flatMap((t) => t.questions), ...app.getAllSectionQuestions("rw"), ...app.getAllSectionQuestions("math")].filter(
    (q) => app.findQuestion(q.id),
  ).length;

const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};

beforeEach(() => {
  localStorage.clear();
  resetSync();
});
afterEach(() => {
  cleanup();
  vi.doUnmock("../src/data/question-index");
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("a page loads only the questions it shows", () => {
  it("knows every question's topic, level and answer without its text", async () => {
    const app = await freshApp();
    const info = app.findQuestionInfo(app.POOL_TOPICS[0].questions[0].id)!;
    expect(info).toMatchObject({ section: "math", domain: "Geometry and Trigonometry", difficulty: "easy" });
    expect(info).not.toHaveProperty("prompt");
    expect(info).not.toHaveProperty("explanation");
    expect(loadedCount(app)).toBe(0);
  });

  it("loads one full set for a module", async () => {
    const app = await freshApp();
    app.open("/run/rw?mode=timed");
    fireEvent.click(await screen.findByRole("button", { name: "Start" }));
    await screen.findAllByRole("radio");
    expect(app.getQuestionBank("rw").questions).toHaveLength(27);
    expect(loadedCount(app)).toBe(27);
  });

  it("loads a small part of the pool for a built test", async () => {
    const app = await freshApp();
    app.open("/run/rw?mode=timed&build=medium-short-2");
    fireEvent.click(await screen.findByRole("button", { name: "Start" }));
    await screen.findAllByRole("radio");
    expect(app.getQuestionBank("rw", 1, "medium-short-2").questions).toHaveLength(10);
    expect(loadedCount(app)).toBeLessThanOrEqual(100);
  });

  it("loads one topic for a topic", async () => {
    const topicApp = await freshApp();
    topicApp.open("/practice/topic/boundaries");
    await screen.findAllByRole("radio");
    expect(loadedCount(topicApp)).toBe(162);
    cleanup();
  });

  it("begins at question 1 after starting a skill over from its results", async () => {
    const app = await freshApp();
    const [first] = app.POOL_TOPICS.find(({ slug }) => slug === "circles")!.questions;
    localStorage.setItem("repsat:v1:topic-answers", JSON.stringify({ [first.id]: { answer: "A", checked: true, seconds: 5, at: Date.now() } }));
    app.open("/practice/topic/circles?view=results");
    fireEvent.click(await screen.findByRole("button", { name: "Start over" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Start over" }));
    expect(await screen.findByRole("heading", { level: 2, name: "Question 1" })).toBeInTheDocument();
  });

  it("opens the day's hard questions with their text", async () => {
    const app = await freshApp();
    app.open("/practice/random/rw?today=1");
    expect(await screen.findByRole("button", { name: "Question 1 of 10" })).toBeInTheDocument();
  });

  it("loads only small parts for random questions, and the next one ahead of time", async () => {
    const app = await freshApp();
    app.open("/practice/random/rw");
    await screen.findAllByRole("radio");
    await waitFor(() => expect(loadedCount(app)).toBeGreaterThan(0));
    expect(loadedCount(app)).toBeLessThanOrEqual(30);
    for (const n of [2, 3, 4]) {
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
      await screen.findByRole("button", { name: `Question ${n}` });
    }
    expect(loadedCount(app)).toBeLessThanOrEqual(60);
  });

  it.each(["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"])("loads no more than one set for the daily question of %s", async (day) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${day}T12:00:00`) });
    const app = await freshApp();
    app.open("/daily");
    await screen.findByRole("button", { name: "Check" });
    expect(loadedCount(app)).toBeGreaterThan(0);
    expect(loadedCount(app)).toBeLessThanOrEqual(27);
  });

  it("loads none for Today, Practice and Progress", async () => {
    for (const [url, heading] of [["/app", /good|hello|hi/i], ["/practice", /practice/i], ["/progress", /progress/i]] as const) {
      const app = await freshApp();
      app.open(url);
      await screen.findAllByRole("heading", { name: heading });
      expect(loadedCount(app)).toBe(0);
      cleanup();
    }
  });

  it.each(["/app", "/practice/topic/transitions", "/lessons/transitions", "/practice/random/rw"])("leaves out the code that draws math on %s", async (url) => {
    const app = await freshApp();
    app.open(url);
    await screen.findAllByRole(url === "/app" || url.startsWith("/lessons") ? "heading" : "radio");
    expect(app.mathCode()).toBeUndefined();
  });

  it.each(["/practice/topic/linear-functions", "/lessons/linear-functions", "/run/math?mode=timed"])("has it before %s opens", async (url) => {
    const app = await freshApp();
    app.open(url);
    await screen.findAllByRole("heading");
    expect(app.mathCode()).toBeDefined();
  });

  it("asks again for the code that draws math after a failure", async () => {
    vi.resetModules();
    let calls = 0;
    vi.doMock("katex", async (original) => {
      if (calls++ === 0) throw new TypeError("Failed to fetch");
      return original();
    });
    const { loadMath, mathCode } = await import("../src/components/exam/katex");
    await expect(loadMath()).rejects.toThrow();
    vi.doUnmock("katex");
    await loadMath();
    expect(mathCode()).toBeDefined();
    expect(loadMath()).toBeUndefined();
  });

  it("shows the text of mistakes and learned questions, and reviews them", async () => {
    let app = await freshApp();
    const [missed, learned] = app.POOL_TOPICS.find((t) => t.slug === "transitions")!.questions.filter((_, i) => i === 0 || i === 50);
    const { LEARNED_STORAGE_KEY, MISTAKES_STORAGE_KEY } = await import("../src/storage/storage-schema");
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify({ [missed.id]: { box: 1, dueOn: today(), addedOn: today() } }));
    localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify({ [learned.id]: today() }));
    app.open("/mistakes");
    await screen.findByRole("link", { name: /(review|practice) this question/i });
    expect(app.findQuestion(missed.id)?.prompt).toBeTruthy();
    // The learned ones are in a closed list: their text comes once it is opened
    expect(app.findQuestion(learned.id)).toBeUndefined();
    fireEvent.click(screen.getByText("See what you learned"));
    const { snippet } = await import("../src/components/practice/snippet");
    await waitFor(() => expect(screen.getByText(snippet(app.findQuestion(learned.id)!))).toBeInTheDocument());
    expect(loadedCount(app)).toBeLessThanOrEqual(20);
    cleanup();

    app = await freshApp();
    app.open("/mistakes/review");
    expect(await screen.findAllByRole("radio")).toHaveLength(4);
  });

  it("queues the mistakes of older saved tests before it picks what to load", async () => {
    const app = await freshApp();
    const [first] = app.getAllSectionQuestions("math");
    const { saveCompletedRun } = await import("../src/storage/storage-service");
    saveCompletedRun(savedRun({ runType: "math", submittedAnswers: { [first.id]: "wrong" } }));
    app.open("/mistakes");
    expect(await screen.findByRole("link", { name: /(review|practice) this question/i })).toBeInTheDocument();
  });
});

describe("a pile of mistakes", () => {
  /** One question out of every ten, so nearly each has its own file */
  async function pile() {
    const app = await freshApp();
    const { MISTAKES_STORAGE_KEY } = await import("../src/storage/storage-schema");
    const ids = app.POOL_TOPICS.flatMap((t) => t.questions.filter((_, i) => i % 10 === 5).map(({ id }) => id));
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(Object.fromEntries(ids.map((id) => [id, { box: 1, dueOn: today(), addedOn: today() }]))));
    return { app, ids, here: () => ids.filter((id) => app.findQuestion(id)).length };
  }

  it("downloads only the questions of a review", async () => {
    const { app, ids, here } = await pile();
    expect(ids.length).toBeGreaterThan(300);
    app.open("/mistakes/review?today=1");
    await screen.findByRole("button", { name: "Check" });
    const total = Number(/of (\d+)$/.exec(screen.getByText(/of \d+$/).textContent!)![1]);
    expect(total).toBeGreaterThanOrEqual(15);
    expect(here()).toBeLessThanOrEqual(total + 5);
    cleanup();

    app.open("/mistakes/review?section=math");
    await screen.findByRole("button", { name: "Check" });
    expect(here()).toBeLessThanOrEqual(50);
  });

  it("opens the Mistakes page with the first of each list, and gets the others when asked", async () => {
    const { app, ids, here } = await pile();
    app.open("/mistakes");
    const aside = await screen.findByRole("region", { name: "Set aside" });
    expect(here()).toBeLessThanOrEqual(45);
    expect(within(aside).getAllByRole("listitem")).toHaveLength(10);
    fireEvent.click(within(aside).getByRole("button", { name: /^See all/ }));
    expect(within(aside).getByRole("button", { name: "Loading…" })).toHaveAttribute("aria-busy", "true");
    expect(await within(aside).findByRole("button", { name: "Show fewer" })).toBeInTheDocument();
    expect(within(aside).getAllByRole("listitem")).toHaveLength(ids.length - 40);
  });

  it("names the skill of a question whose text can't be loaded", async () => {
    const { app, ids } = await pile();
    app.open("/mistakes");
    const aside = await screen.findByRole("region", { name: "Set aside" });
    const { parts } = await import("../src/data/question-index");
    for (const part of parts) vi.spyOn(part, "load").mockRejectedValue(new TypeError("Failed to fetch"));
    fireEvent.click(within(aside).getByRole("button", { name: /^See all/ }));
    await within(aside).findByRole("button", { name: "Show fewer" });
    expect(within(aside).getAllByRole("listitem")).toHaveLength(ids.length - 40);
    const last = app.POOL_TOPICS.at(-1)!.skill;
    expect(within(aside).getAllByRole("link", { name: `Review this question: ${last}` }).length).toBeGreaterThan(0);
  });
});

const savedRun = (over: object) => ({
  schemaVersion: 1 as const,
  runId: "run-1",
  runType: "rw" as const,
  moduleTitle: "Practice test",
  timingMode: "timed" as const,
  completedAtEpochMs: Date.now(),
  elapsedSeconds: 600,
  expiredByTimer: false,
  totalQuestions: 27,
  correctCount: 0,
  accuracyPercent: 0,
  toolUsage: {
    usedNavigation: false,
    highlightsCreated: 0,
    crossOutsUsed: 0,
    questionsFlagged: 0,
    calculatorOpened: false,
    referenceSheetOpened: false,
    gridInEntered: false,
  },
  submittedAnswers: {},
  flaggedQuestionIds: [],
  ...over,
});

describe("practice tests", () => {
  async function takenModule() {
    const app = await freshApp();
    const store = await import("../src/practice-test/store");
    const { saveCompletedRun } = await import("../src/storage/storage-service");
    const test = store.startPracticeTest(["rw"], "timed");
    const ids = test.modules["rw-1"]!.questionIds;
    const right = Object.fromEntries(
      ids.map((id) => {
        const q = app.findQuestionInfo(id)!;
        return [id, q.type === "mcq" ? q.correctAnswer : null];
      }),
    );
    // Accounts keep saved tests in a store that sorts the keys, so the order can't be read from the answers
    const sorted = Object.fromEntries(Object.entries(right).sort(([a], [b]) => a.localeCompare(b)));
    saveCompletedRun(savedRun({ build: "pt-1", submittedAnswers: sorted, correctCount: 27, accuracyPercent: 100 }));
    return { app, store, ids, right };
  }

  it("fetches a module's questions while its start page is read", async () => {
    const { app, ids } = await takenModule();
    app.open("/test");
    await waitFor(() => expect(ids.every((id) => app.findQuestion(id))).toBe(true));
  });

  it("reviews the questions that were in the test, also after it ended", async () => {
    const { app, store, ids, right } = await takenModule();
    store.recordPracticeModule("rw", 1, right, Date.now(), "run-1");
    store.recordPracticeModule("rw", 2, {}, Date.now(), "run-2");
    expect(store.currentPracticeTest()).toBeNull();
    app.open("/review/run-1");
    const numbers = await screen.findAllByRole("button", { name: /^Question \d+, .*correct/i });
    expect(numbers).toHaveLength(27);
    expect(numbers.every((b) => !/incorrect|unanswered|skipped/i.test(b.getAttribute("aria-label") ?? b.textContent ?? ""))).toBe(true);
    expect(app.savedRunBank(savedRun({ build: "pt-1", submittedAnswers: right })).questions.map((q) => q.id)).toEqual(ids);
  });
});

describe("when the questions can't be loaded", () => {
  it("says so and offers another try", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.resetModules();
    vi.doMock("../src/data/question-index", async (original) => {
      const real = await original<typeof import("../src/data/question-index")>();
      return { ...real, parts: real.parts.map((part) => ({ ...part, load: () => Promise.reject(new TypeError("Failed to fetch")) })) };
    });
    const { routes } = await import("../src/routes");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/run/rw"] })} />);
    expect(await screen.findByRole("heading", { name: "This page didn't load" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("asks again for a part that failed", async () => {
    vi.resetModules();
    let calls = 0;
    vi.doMock("../src/data/question-index", async (original) => {
      const real = await original<typeof import("../src/data/question-index")>();
      return {
        ...real,
        parts: real.parts.map((part) => ({ ...part, load: () => (calls++ === 0 ? Promise.reject(new TypeError("Failed to fetch")) : part.load()) })),
      };
    });
    const { loadQuestions, findQuestion } = await import("../src/data/question-store");
    const { getAllSectionQuestions } = await import("../src/data/questions");
    const { id } = getAllSectionQuestions("rw")[0];
    await expect(loadQuestions([id])).rejects.toThrow("Failed to fetch");
    await loadQuestions([id]);
    expect(findQuestion(id)?.prompt).toBeTruthy();
    expect(loadQuestions([id])).toBeUndefined();
  });
});

describe("a sync that brings in new mistakes", () => {
  it("redraws the page once their text is here", async () => {
    const app = await freshApp();
    const { MISTAKES_STORAGE_KEY } = await import("../src/storage/storage-schema");
    app.open("/mistakes");
    await screen.findByText("Nothing to review yet");
    const missed = app.POOL_TOPICS[3].questions[25].id;
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify({ [missed]: { box: 1, dueOn: today(), addedOn: today() } }));
    act(() => setSync({ progressVersion: 1 }));
    expect(await screen.findByRole("link", { name: /(review|practice) this question/i })).toBeInTheDocument();
  });
});
