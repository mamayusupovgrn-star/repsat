import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../src/App";
import { discardPracticeTest, loadPracticeTests, recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import { loadRunHistory, saveCompletedRun } from "../src/storage/storage-service";
import { knowEveryWord } from "./know-every-word";
import { validRun } from "./sync-helpers";

function PhoneBack() {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>Phone Back</button>;
}
const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={["/app", path]} initialIndex={1}>
      <App />
      <PhoneBack />
    </MemoryRouter>,
  );
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const heading = (name: string) => screen.getByRole("heading", { level: 1, name });

function handIn() {
  press(/^Question \d+ of/);
  press("Go to Check Your Work");
  press("Submit Module");
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
}
function takeReadingAndWriting() {
  show("/practice#test");
  fireEvent.click(screen.getByRole("radio", { name: /^Reading and Writing/ }));
  press("Start test");
  press("Start Module 1");
  handIn();
  press("Start Module 2");
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("the phone's Back button on the results of a full test", () => {
  it("leaves them with one press", () => {
    takeReadingAndWriting();
    handIn();
    expect(heading("Practice test finished")).toBeInTheDocument();
    press("Phone Back");
    expect(heading("Practice")).toBeInTheDocument();
  });

  it("doesn't open a module that was left on the way", () => {
    takeReadingAndWriting();
    press("Exit Test");
    press("Exit to Practice Test");
    press("Resume Module 2");
    handIn();
    press("Phone Back");
    expect(heading("Practice")).toBeInTheDocument();
  });
});

describe("the review of a full test's module", () => {
  it("goes back to the score, and Back leaves from there", () => {
    takeReadingAndWriting();
    handIn();
    fireEvent.click(screen.getByRole("link", { name: "Review Module 1" }));
    fireEvent.click(screen.getByRole("link", { name: "Back to your score" }));
    expect(heading("Practice test finished")).toBeInTheDocument();
    press("Phone Back");
    expect(heading("Practice")).toBeInTheDocument();
  });

  it("opens that test's score when it was opened by its address", () => {
    takeReadingAndWriting();
    handIn();
    const [test] = loadPracticeTests();
    cleanup();
    show(`/review/${test.modules["rw-1"]!.runId}`);
    expect(screen.getByRole("link", { name: "Back to your score" })).toHaveAttribute("href", `/test?id=${test.id}`);
  });

  it("goes back to Progress when the test has no score", () => {
    takeReadingAndWriting();
    discardPracticeTest();
    cleanup();
    show(`/review/${loadRunHistory().runs[0].runId}`);
    expect(screen.getByRole("link", { name: "Back to Progress" })).toBeInTheDocument();
  });
});

describe("Today while a full test is underway", () => {
  const box = () => screen.getByRole("region", { name: "Today's practice" });
  const steps = () => within(box()).getAllByRole("listitem");

  it("puts it first", () => {
    startPracticeTest(["rw", "math"], "timed");
    for (const stage of [1, 2] as const) recordPracticeModule("rw", stage, {});
    show("/app");
    expect(within(box()).getByRole("link", { name: "Continue Full practice test" })).toHaveAttribute("href", "/test");
    expect(steps()[0]).toHaveTextContent("Full practice test54 of 98");
    expect(steps()[1]).toHaveTextContent("Daily question");
  });

  it("keeps it there after another test was finished today", () => {
    knowEveryWord();
    saveCompletedRun(validRun("today", Date.now()));
    startPracticeTest(["rw", "math"], "timed");
    show("/app");
    expect(steps()[0]).toHaveTextContent("Full practice test98 questions");
    expect(steps().at(-1)).toHaveTextContent("(done)");
  });

  it("doesn't show it twice while one of its modules is open", () => {
    startPracticeTest(["rw", "math"], "timed");
    show("/test");
    press("Start Module 1");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    cleanup();
    show("/app");
    expect(screen.getByRole("button", { name: "Resume" })).toBeInTheDocument();
    expect(steps()[0]).toHaveTextContent("Daily question");
    expect(box()).not.toHaveTextContent("Full practice test");
  });
});
