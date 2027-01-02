import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import type { Question } from "../src/data/schemas/question-schema";
import { dailyQuestion } from "../src/progress/daily-question";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, loadMistakes, removeMistake } from "../src/progress/mistakes";
import { countFirstTries } from "../src/progress/question-counts";
import { forgetTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";
import { routes } from "../src/routes";
import { clearLocalProgress } from "../src/sync/state";
import { COUNT_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveCompletedRun } from "../src/storage/storage-service";
import { FULL_TOPICS } from "./full-topics";
import { pressStart } from "./press-start";
import { validRun } from "./sync-helpers";

const site = vi.hoisted(() => ({ COUNT_URL: "https://db.test/rest/v1/rpc/count_answers", COUNT_KEY: "public-key" }));
vi.mock("../src/config/counts", () => ({
  get COUNT_URL() {
    return site.COUNT_URL;
  },
  get COUNT_KEY() {
    return site.COUNT_KEY;
  },
}));

// The first page also loads the app, which can take over a second here
configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });

const topic = FULL_TOPICS.find((t) => t.slug === "boundaries")!;
const [first, second, third] = topic.questions;
const PAGE = "/practice/topic/boundaries";
const today = toIsoDay(new Date());
const send = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status: 204 }));
/** Everything that was sent, as [right, wrong] */
const sent = () => send.mock.calls.map(([, init]) => JSON.parse(init.body as string)).map(({ correct, wrong }) => [correct, wrong]);

async function open(url: string) {
  cleanup();
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  await screen.findAllByRole("heading");
}
const choose = (question: Question, right: boolean) => {
  const correct = "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
  fireEvent.click(screen.getAllByRole("radio")[right ? correct : (correct + 1) % 4]);
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const checked = (answer = "A") => ({ answer, checked: true, seconds: 5 });

beforeEach(() => {
  localStorage.clear();
  site.COUNT_URL = "https://db.test/rest/v1/rpc/count_answers";
  send.mockClear();
  vi.stubGlobal("fetch", send);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the count of right and wrong answers", () => {
  it("gets the question's number and whether it was right, and nothing else", async () => {
    await open(PAGE);
    choose(first, true);
    press("Check");
    expect(send).toHaveBeenCalledTimes(1);
    const [url, init] = send.mock.calls[0];
    expect(url).toBe(site.COUNT_URL);
    expect(JSON.parse(init.body as string)).toEqual({ correct: [first.id], wrong: [] });
    // The site's public key alone: no sign-in goes with it
    expect(init.headers).toEqual({ apikey: "public-key", "Content-Type": "application/json" });
    expect(init).toMatchObject({ method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true });
  });

  it("gets answers left without Check once the student is out of the practice", async () => {
    await open(PAGE);
    choose(first, true);
    press("Next");
    choose(second, false);
    press("Next");
    expect(send).not.toHaveBeenCalled();
    press("Exit practice");
    await screen.findByRole("heading", { level: 1, name: "Practice" });
    expect(sent()).toEqual([[[first.id], [second.id]]]);
  });

  it("gets the daily question", async () => {
    const question = dailyQuestion(today);
    await open("/daily");
    if (question.type === "mcq") fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(question.correctAnswer)]);
    else fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: question.acceptedAnswers.displayAnswer.split(" ")[0] } });
    press("Check");
    expect(sent()).toEqual([[[question.id], []]]);
  });

  it("gets a test's answers together, without its blanks", async () => {
    await open("/run/rw?mode=untimed&set=1");
    pressStart();
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Next");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press(/^Question \d+ of/);
    press("Go to Check Your Work");
    press("Submit Module");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
    expect(send).toHaveBeenCalledTimes(1);
    expect(sent()[0].flat()).toHaveLength(2);
  });
});

describe("only a first try counts", () => {
  const tries = () => countFirstTries([{ id: first.id, correct: true }]);

  it("not a question that was checked in practice", () => {
    saveTopicAnswers({ [first.id]: checked() });
    tries();
    expect(send).not.toHaveBeenCalled();
  });

  it("not one of a skill that was started over", () => {
    saveTopicAnswers({ [first.id]: checked() });
    forgetTopicAnswers([first.id]);
    tries();
    expect(send).not.toHaveBeenCalled();
  });

  it("not one from an earlier test, answered or blank: its answer was shown", () => {
    saveCompletedRun({ ...validRun("a", Date.now()), submittedAnswers: { [first.id]: null } });
    tries();
    expect(send).not.toHaveBeenCalled();
  });

  it("not one from the mistakes", () => {
    addMistakes([first.id], today);
    tries();
    expect(send).not.toHaveBeenCalled();
    removeMistake(first.id);
    tries();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("not a mistake review", async () => {
    addMistakes([first.id], addDays(today, -1));
    await open("/mistakes/review");
    choose(first, true);
    press("Check");
    expect(send).not.toHaveBeenCalled();
  });

  it("but one that is still being answered does", () => {
    saveTopicAnswers({ [first.id]: { ...checked(), checked: false } });
    tries();
    expect(sent()).toEqual([[[first.id], []]]);
  });
});

describe("sending", () => {
  it("splits a long list into what the database takes at once", () => {
    countFirstTries(FULL_TOPICS.flatMap((t) => t.questions).slice(0, 130).map(({ id }) => ({ id, correct: true })));
    expect(sent().map(([right]) => right.length)).toEqual([60, 60, 10]);
  });

  it("never gets in the way when it fails", async () => {
    send.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await open(PAGE);
    choose(third, false);
    choose(first, true);
    press("Check");
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("is off in a build that has no address for it", () => {
    site.COUNT_URL = "";
    countFirstTries([{ id: first.id, correct: true }]);
    expect(send).not.toHaveBeenCalled();
  });

  it("is off when the browser can't keep a choice or what was answered", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    countFirstTries([{ id: first.id, correct: true }]);
    get.mockRestore();
    expect(send).not.toHaveBeenCalled();
  });
});

describe("the Privacy page", () => {
  const box = () => screen.getByRole("checkbox", { name: /count my answers/i });

  it("has a switch that stops the count, and remembers it", async () => {
    await open("/privacy");
    expect(box()).toBeChecked();
    fireEvent.click(box());
    expect(box()).not.toBeChecked();
    expect(localStorage.getItem(COUNT_STORAGE_KEY)).toBe("off");
    countFirstTries([{ id: first.id, correct: true }]);
    expect(send).not.toHaveBeenCalled();

    await open("/privacy");
    expect(box()).not.toBeChecked();
    fireEvent.click(box());
    expect(localStorage.getItem(COUNT_STORAGE_KEY)).toBeNull();
    countFirstTries([{ id: first.id, correct: true }]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("keeps the count off when the progress is removed, as signing out can do", () => {
    localStorage.setItem(COUNT_STORAGE_KEY, "off");
    addMistakes([first.id], today);
    clearLocalProgress();
    expect(loadMistakes()).toEqual({});
    expect(localStorage.getItem(COUNT_STORAGE_KEY)).toBe("off");
  });

  it("says what is sent, and no longer that nothing is", async () => {
    await open("/privacy");
    const text = document.body.textContent!;
    expect(text).toMatch(/the question's number and whether your answer was right/i);
    expect(text).toMatch(/your IP address while it receives/i);
    expect(text).not.toMatch(/nothing you do in RepSAT is sent/i);
  });

  it("says nothing about a count in a build without one", async () => {
    site.COUNT_URL = "";
    await open("/privacy");
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(document.body.textContent).not.toMatch(/whether your answer was right/i);
  });
});
