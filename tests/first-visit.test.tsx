import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { recordActivity } from "../src/progress/activity";

function visit(path: string) {
  cleanup();
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
/** The line for a new student, or null */
const line = () => screen.queryByRole("note");
const SKILL = "/practice/topic/transitions";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("a student who comes straight to a question", () => {
  it.each([SKILL, "/daily"])("reads on %s what the site is under the first checked answer, and nothing stands over the question before", (path) => {
    visit(path);
    // A line over the question took 44px from it, and made some first questions scroll on a small laptop
    expect(line()).toBeNull();
    expect(document.querySelector(".a-welcome")).toBeNull();
    expect(screen.queryByText(/free SAT practice/i)).toBeNull();
    // The daily question changes with the date: some have choices, some take a typed answer
    const choice = screen.queryAllByRole("radio")[0];
    if (choice) fireEvent.click(choice);
    else fireEvent.change(screen.getByLabelText("Your Answer"), { target: { value: "7" } });
    expect(line()).toBeNull();
    press("Check");
    expect(within(screen.getByRole("group", { name: "Explanation" })).getByRole("note")).toHaveTextContent(/^Saved\. RepSAT is free SAT practice\.$/);
    visit(SKILL);
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    expect(line()).toBeNull();
  });

  it("says it once: not under the next answer, and still under the first", () => {
    visit(SKILL);
    press("Next");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    expect(line()).toBeInTheDocument();
    press("Next");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    expect(line()).toBeNull();
    press("Back");
    expect(line()).toBeInTheDocument();
  });

  it("says nothing to a student who has practiced before", () => {
    recordActivity("2026-12-01", 10);
    visit(SKILL);
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    expect(line()).toBeNull();
  });

  it("promises to save nothing when the browser keeps nothing", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    visit(SKILL);
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    expect(line()).toHaveTextContent(/^RepSAT is free SAT practice\.$/);
  });

  it("has the skill as the page's heading, and the question under it", () => {
    visit(SKILL);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Transitions"]);
    expect(screen.getByRole("heading", { level: 2, name: "Question 1" })).toBeInTheDocument();
    visit("/daily");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Daily question");
  });
});

describe("the way to the full practice test", () => {
  it("starts on the homepage, under the main button", () => {
    visit("/");
    const link = screen.getByRole("link", { name: "Take a full practice test" });
    expect(link).toHaveAttribute("href", "/practice#test");
    fireEvent.click(link);
    expect(screen.getByRole("heading", { level: 2, name: "Full practice test" })).toBeInTheDocument();
  });

  it("opens a tab at its start when it is pressed far down the page", () => {
    const { container } = visit("/practice");
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const tabs = screen.getByRole("navigation", { name: "Ways to practice" });
    const above = (top: number) =>
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top, bottom: top } as DOMRect);

    above(300);
    fireEvent.click(within(tabs).getByRole("link", { name: "Modules" }));
    expect(scroll).not.toHaveBeenCalled();

    above(-900);
    fireEvent.click(within(tabs).getByRole("link", { name: "Full test" }));
    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll.mock.contexts[0]).toBe(container.querySelector(".pr-tab"));
  });
});
