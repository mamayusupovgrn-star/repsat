import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { dayPlan } from "../src/progress/day-plan";
import { loadGoal } from "../src/progress/goal";
import { loadName } from "../src/progress/name";
import { loadWelcome, saveWelcome, startSection } from "../src/progress/welcome";
import { PRACTICE_TESTS_STORAGE_KEY, WELCOME_STORAGE_KEY, WORDS_STORAGE_KEY } from "../src/storage/storage-schema";
import { loadTestDate } from "../src/storage/storage-service";
import { isValidValue } from "../src/sync/keys";
import { resetSync, runtimeMock, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);
vi.mock("../src/sync/config", () => ({ SYNC_CONFIGURED: true, EMAIL_SIGN_IN: false, SUPABASE_URL: "", SUPABASE_KEY: "" }));

/** Signed in, and the first save has come back: what this account already holds is known */
const SYNCED = { ...SIGNED_IN, name: "Maria Lopez", lastSyncedAt: 1 };

function open(path = "/account") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const h1 = () => screen.getByRole("heading", { level: 1 });
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const next = () => press("Continue");
const skip = () => press("Skip");

beforeEach(() => {
  resetSync();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2027, 0, 10, 12));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("when the welcome questions show", () => {
  it("greets a student who just signed in, in place of the account page", () => {
    setSync(SYNCED);
    open();
    expect(h1()).toHaveTextContent("Welcome to Repset");
    expect(screen.getByRole("textbox", { name: "What should we call you?" })).toHaveValue("Maria Lopez");
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
  });

  it("waits for the first save, so a student who answered on another device isn't asked again", () => {
    setSync(SIGNED_IN);
    open();
    expect(h1()).toHaveTextContent("Account");
  });

  it("doesn't cut in on a question about this browser's practice", () => {
    setSync({ ...SYNCED, question: "is-it-yours" });
    open();
    expect(h1()).toHaveTextContent("Account");
  });

  it("isn't shown to a student without an account", () => {
    setSync(SIGNED_OUT);
    open();
    expect(h1()).toHaveTextContent("Sign in to keep your progress");
  });

  it("isn't shown a second time", () => {
    saveWelcome({ want: [], done: "2027-01-09" });
    setSync(SYNCED);
    open();
    expect(h1()).toHaveTextContent("Account");
  });
});

describe("answering the welcome questions", () => {
  it("saves each answer, sums them up and leads to today's practice", () => {
    setSync(SYNCED);
    open();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " Sam " } });
    next();
    expect(loadName()).toBe("Sam");

    expect(h1()).toHaveTextContent("What do you want to get better at?");
    press(/^Math/);
    press(/^Vocabulary/);
    expect(screen.getByRole("button", { name: /^Math/ })).toHaveAttribute("aria-pressed", "true");
    next();
    expect(loadWelcome()).toEqual({ want: ["math", "words"] });

    expect(h1()).toHaveTextContent("When is your SAT?");
    press(/^Mar 6/);
    next();
    expect(loadTestDate()).toBe("2027-03-06");

    expect(h1()).toHaveTextContent("What score are you aiming for?");
    fireEvent.change(screen.getByRole("slider", { name: "Goal score" }), { target: { value: "1450" } });
    next();
    const goal = loadGoal()!;
    expect(goal.rw + goal.math).toBe(1450);

    expect(h1()).toHaveTextContent("How did you hear about Repset?");
    expect(screen.getByText(/without your name/)).toBeInTheDocument();
    press("Friend or classmate");
    next();
    expect(runtimeMock.heardFrom).toHaveBeenCalledWith("friend");

    expect(h1()).toHaveTextContent("You're all set, Sam");
    const sum = within(screen.getByRole("list", { name: "Your plan" }));
    expect(sum.getByText("March 6 · 55 days")).toBeInTheDocument();
    expect(sum.getByText("1450")).toBeInTheDocument();
    expect(sum.getByText("Word cards, then Math")).toBeInTheDocument();
    expect(loadWelcome()).toEqual({ want: ["math", "words"], done: "2027-01-10" });
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();

    press("Start today's practice");
    expect(h1()).toHaveTextContent("Good afternoon, Sam");
  });

  it("saves nothing for a question that is skipped, and still doesn't ask again", () => {
    setSync(SYNCED);
    open();
    for (let question = 0; question < 5; question++) skip();
    expect(h1()).toHaveTextContent("You're all set, Maria");
    expect(loadName()).toBeNull();
    expect(loadTestDate()).toBeNull();
    expect(loadGoal()).toBeNull();
    expect(runtimeMock.heardFrom).not.toHaveBeenCalled();
    expect(loadWelcome()).toEqual({ want: [], done: "2027-01-10" });
    expect(screen.queryByRole("list", { name: "Your plan" })).toBeNull();
    press("Go to my account");
    expect(h1()).toHaveTextContent("Account");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("doesn't turn Google's name into a chosen one, or send an answer nobody picked", () => {
    setSync(SYNCED);
    open();
    for (let question = 0; question < 5; question++) next();
    expect(loadName()).toBeNull();
    expect(loadTestDate()).toBeNull();
    expect(runtimeMock.heardFrom).not.toHaveBeenCalled();
    expect(h1()).toHaveTextContent("You're all set, Maria");
  });

  it("takes only one answer to how the student heard, and lets them take it back", () => {
    setSync(SYNCED);
    open();
    for (let question = 0; question < 4; question++) skip();
    press("YouTube");
    press("Telegram");
    expect(screen.getByRole("button", { name: "YouTube" })).toHaveAttribute("aria-pressed", "false");
    press("Telegram");
    next();
    expect(runtimeMock.heardFrom).not.toHaveBeenCalled();
  });

  it("offers the next official dates, and no date for a student who isn't sure", () => {
    setSync(SYNCED);
    open();
    skip();
    skip();
    const dates = within(screen.getByRole("group", { name: "Test dates" })).getAllByRole("button");
    expect(dates.map((date) => date.textContent)).toEqual(["Mar 6In 55 days", "May 1In 111 days", "Jun 5In 146 days", "Not sureI'll pick it later"]);
    press(/^May 1/);
    press(/^Not sure/);
    next();
    expect(loadTestDate()).toBeNull();
  });

  it("goes back a question, with the answer still there", () => {
    setSync(SYNCED);
    open();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    next();
    press(/^Math/);
    next();
    press("Back");
    expect(h1()).toHaveTextContent("What do you want to get better at?");
    expect(screen.getByRole("button", { name: /^Math/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("moves the keyboard to each new question and says how far along it is", () => {
    setSync(SYNCED);
    open();
    expect(screen.getByText("Question 1 of 5")).toBeInTheDocument();
    next();
    expect(h1()).toHaveFocus();
    expect(screen.getByText("Question 2 of 5")).toBeInTheDocument();
  });
});

describe("what the student wants to get better at", () => {
  const titles = () => {
    const plan = dayPlan([], new Date());
    return [...plan.steps.map((step) => step.title), plan.more?.title ?? ""].join(" | ");
  };

  it("decides the section a new student's day starts with", () => {
    expect(startSection()).toBeUndefined();
    expect(titles()).toMatch(/Reading/);
    saveWelcome({ want: ["math", "words"] });
    expect(startSection()).toBe("math");
    expect(titles()).toMatch(/Math/);
    expect(titles()).not.toMatch(/Reading/);
  });

  it("leaves the choice to Repset when both sections, or neither, were picked", () => {
    saveWelcome({ want: ["rw", "math"] });
    expect(startSection()).toBeUndefined();
    saveWelcome({ want: ["tests"] });
    expect(startSection()).toBeUndefined();
    expect(titles()).toMatch(/Reading/);
  });

  it("puts the word cards first for a student who asked for vocabulary", () => {
    localStorage.removeItem(WORDS_STORAGE_KEY);
    const keys = () => dayPlan([], new Date()).steps.map((step) => step.key);
    expect(keys()).toEqual(["daily", "words", "test"]);
    saveWelcome({ want: ["words"] });
    expect(keys()).toEqual(["words", "daily", "test"]);
  });

  it("still starts with a full practice test that was left in the middle: its clock may be running", () => {
    localStorage.removeItem(WORDS_STORAGE_KEY);
    saveWelcome({ want: ["words"] });
    localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify([{ id: "t", sections: ["rw", "math"], timingMode: "timed", startedAtEpochMs: Date.now(), modules: {} }]));
    expect(dayPlan([], new Date()).steps.map((step) => step.key)).toEqual(["test", "words", "daily"]);
  });

  it("offers a full practice test next to a new student's first set when they asked for full tests", () => {
    expect(dayPlan([], new Date()).more).toBeNull();
    saveWelcome({ want: ["tests"] });
    const plan = dayPlan([], new Date());
    // The first set stays the day's part: two hours are not asked of anyone on the first day
    expect(plan.steps.at(-1)).toMatchObject({ key: "test", total: 27 });
    expect(plan.more).toEqual({ title: "Full practice test", time: "2 h 14 min", to: "/practice#test" });
  });

  it("says on the last screen what the vocabulary and full test choices lead to", () => {
    setSync(SYNCED);
    open();
    skip();
    press(/^Vocabulary/);
    press(/^Full practice tests/);
    next();
    for (let question = 0; question < 3; question++) skip();
    const sum = within(screen.getByRole("list", { name: "Your plan" }));
    expect(sum.getByText("Today starts with").nextSibling).toHaveTextContent("Word cards");
    expect(sum.getByText("Your weekly test").nextSibling).toHaveTextContent("A full practice test");
  });

  it("can be changed on the account page", () => {
    saveWelcome({ want: ["math"], done: "2027-01-09" });
    setSync(SYNCED);
    open();
    const row = screen.getByRole("button", { name: /^Working on/ });
    expect(row).toHaveTextContent("Math");
    fireEvent.click(row);
    press(/^Reading and Writing/);
    expect(loadWelcome()).toEqual({ want: ["rw", "math"], done: "2027-01-09" });
    expect(row).toHaveTextContent("Reading and Writing, Math");
    press(/^Math/);
    press(/^Reading and Writing/);
    expect(row).toHaveTextContent("Not set");
  });

  it("is kept only in a shape the app wrote", () => {
    expect(isValidValue(WELCOME_STORAGE_KEY, '{"want":["math"],"done":"2027-01-10"}')).toBe(true);
    expect(isValidValue(WELCOME_STORAGE_KEY, "{}")).toBe(true);
    for (const bad of ['{"want":["chess"]}', '{"want":"math"}', '{"want":[],"done":"soon"}', "[]", "x"]) {
      expect(isValidValue(WELCOME_STORAGE_KEY, bad)).toBe(false);
      localStorage.setItem(WELCOME_STORAGE_KEY, bad);
      expect(loadWelcome()).toBeNull();
    }
  });
});
