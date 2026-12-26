import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { nextSet, nextTest } from "../src/progress/next-test";
import { loadActiveRun, saveCompletedRun } from "../src/storage/storage-service";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { validRun } from "./sync-helpers";
import { pressStart } from "./press-start";

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const open = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
  );
  pressStart();
};
function submit() {
  fireEvent.click(screen.getByRole("button", { name: /^Question \d+ of/ }));
  press(/Go to Check Your Work|Check Your Work/);
  press("Submit Module");
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const math = (moduleNumber: 1 | 2 | 3): CompletedRunRecord => ({ ...validRun(`m${moduleNumber}`, Date.now()), runType: "math", moduleNumber });
const built = (build: string): CompletedRunRecord => ({ ...math(1), runId: build, build });

describe("which test comes next", () => {
  it("is the first set of the section that wasn't finished", () => {
    expect(nextSet([], "math")).toBe(1);
    expect(nextSet([math(1), math(3)], "math")).toBe(2);
    expect(nextSet([math(1), math(2), math(3)], "math")).toBeNull();
    expect(nextSet([built("hard-short-1")], "math")).toBe(1);
  });

  it("is a test of the same kind after a built one", () => {
    const runs = [built("hard-short-1"), built("hard-short-3")];
    expect(nextTest(runs, "math", "hard-short-1")).toEqual({ name: "test 2", moduleNumber: 1, build: "hard-short-2" });
    expect(nextTest(runs, "math", null)).toEqual({ name: "Set 1", moduleNumber: 1, build: null });
    // A module of a full practice test has no next one of its own
    expect(nextTest(runs, "math", "pt-1-first")).toBeNull();
  });
});

describe("after a test", () => {
  it("offers the next set first, and opens it on its own page", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    open("/run/math?mode=untimed");
    submit();
    press("Take this set again");
    pressStart();
    expect(screen.getByRole("button", { name: "Question 1 of 22" })).toBeInTheDocument();
    submit();
    press("Start Set 2");
    pressStart();
    expect(screen.getByRole("button", { name: "Question 1 of 22" })).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ runType: "math", moduleNumber: 2, timingMode: "untimed" });
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it("sends a student who finished every set to all the tests", () => {
    for (const set of [1, 2, 3] as const) saveCompletedRun(math(set));
    open("/review/m1");
    expect(screen.getByRole("link", { name: "Choose another test" })).toHaveAttribute("href", "/practice#build");
    expect(screen.queryByRole("button", { name: /^Start Set/ })).toBeNull();
  });

  it("asks before a test started from an old result replaces an unfinished one", () => {
    saveCompletedRun(math(1));
    open("/run/rw?mode=untimed");
    cleanup();
    open("/review/m1");
    press("Start Set 2");
    expect(screen.getByRole("dialog", { name: "Replace unfinished test?" })).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ runType: "rw" });
  });
});
