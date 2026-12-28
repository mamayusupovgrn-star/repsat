import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic } from "../src/data/pool";
import { startPracticeTest } from "../src/practice-test/store";
import { recordActivity } from "../src/progress/activity";
import { toIsoDay } from "../src/progress/dates";
import { saveTopicAnswers } from "../src/progress/topic-answers";
import { TEST_DATE_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveTestDate } from "../src/storage/storage-service";
import { resetSync, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);
vi.mock("../src/sync/config", () => ({ SYNC_CONFIGURED: true, EMAIL_SIGN_IN: false, SUPABASE_URL: "", SUPABASE_KEY: "" }));

function visit(path: string) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
const answer = (slug: string, count: number) =>
  saveTopicAnswers(Object.fromEntries(findPoolTopic(slug)!.questions.slice(0, count).map(({ id }) => [id, { answer: "A", checked: true, seconds: 5 }])));
const today = toIsoDay(new Date());

beforeEach(() => {
  localStorage.clear();
  resetSync();
  setSync(SIGNED_OUT);
});
afterEach(cleanup);

describe("the homepage's main button", () => {
  const button = () => screen.getByRole("main").querySelector(".l-hero .a-btn")!;
  /** The homepage looks up the skill after it is drawn */
  async function visitHome() {
    visit("/");
    expect(button()).toHaveTextContent(/^Start practicing$/);
    await act(async () => void (await import("../src/progress/started-topics")));
  }

  it("goes on with the skill a returning student was in", async () => {
    answer("transitions", 3);
    await visitHome();
    expect(button()).toHaveTextContent(/^Continue Transitions$/);
    expect(button()).toHaveAttribute("href", "/practice/topic/transitions");
  });

  it("leaves out a skill name that is too long for a button", async () => {
    const slug = "nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables";
    answer(slug, 1);
    await visitHome();
    expect(button()).toHaveTextContent(/^Continue practicing$/);
    expect(button()).toHaveAttribute("href", `/practice/topic/${slug}`);
  });

  it("still leads to Today when nothing is started, a test is open or the SAT is here", async () => {
    const leadsToToday = async () => {
      await visitHome();
      expect(button()).toHaveTextContent(/^Start practicing$/);
      expect(button()).toHaveAttribute("href", "/app");
    };
    await leadsToToday();
    answer("transitions", 3);
    saveTestDate(today);
    await leadsToToday();
    localStorage.removeItem(TEST_DATE_STORAGE_KEY);
    startPracticeTest(["rw", "math"], "timed");
    await leadsToToday();
  });
});

describe("the offer to sign in on Today", () => {
  const offer = () => within(screen.getByRole("main")).queryByRole("link", { name: "Sign in to keep your progress on all your devices" });

  it("comes once there is practice worth keeping, and not to a student who is signed in", () => {
    recordActivity(today, 9);
    visit("/app");
    expect(offer()).toBeNull();
    recordActivity(today, 1);
    visit("/app");
    expect(offer()).toHaveAttribute("href", "/account");
    setSync(SIGNED_IN);
    visit("/app");
    expect(offer()).toBeNull();
  });

  it("waits while the SAT is here", () => {
    recordActivity(today, 30);
    saveTestDate(today);
    visit("/app");
    expect(offer()).toBeNull();
  });
});

describe("the About page", () => {
  it("is about practice with questions, and its first steps lead to the full practice test", () => {
    visit("/about");
    const main = screen.getByRole("main");
    expect(main).not.toHaveTextContent(/mechanics|friction/i);
    expect(main).toHaveTextContent(/original questions for all 29 skills/);
    const steps = within(main).getByRole("heading", { name: "How to Start" }).parentElement!;
    expect(steps).toHaveTextContent(/98 questions in 2 h 14 min/);
    expect(within(steps).getByRole("link", { name: "full practice test" })).toHaveAttribute("href", "/practice#test");
    visit("/terms");
    expect(screen.getByRole("main")).not.toHaveTextContent(/mechanics/i);
  });
});
