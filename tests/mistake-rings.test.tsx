import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { addMistakes, answerMistake } from "../src/progress/mistakes";

const questions = getQuestionBank("math").questions;
const DAY = "2026-12-05";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** A mistake answered right so many times since */
function right(index: number, times: number, day = DAY) {
  addMistakes([questions[index].id], DAY);
  for (let i = 0; i < times; i++) answerMistake(questions[index].id, true, day);
}

function show() {
  cleanup();
  render(
    <MemoryRouter initialEntries={["/progress"]}>
      <App />
    </MemoryRouter>,
  );
  return screen.queryByRole("region", { name: "Mistakes" });
}
const rings = (region: HTMLElement) => within(region).getAllByRole("listitem").map((item) => item.textContent);

describe("mistakes on Progress", () => {
  it("are left out until there is one", () => {
    expect(show()).toBeNull();
  });

  it("fill three rings, with the last one learned beside them", async () => {
    right(0, 3);
    right(1, 3, "2026-12-27");
    right(2, 2);
    right(3, 1);
    right(4, 0);
    const region = show()!;
    expect(region).toHaveTextContent("5 mistakes so far");
    expect(rings(region)).toEqual(["4right at least once", "3right twice", "2learned"]);
    expect(region).toHaveTextContent("Learned Dec 27");
    expect(region.querySelector(".a-last-text")!.textContent).not.toBe("");
    expect(within(region).getByRole("link", { name: "Open Mistakes" })).toHaveAttribute("href", "/mistakes");
    expect(within(region).queryByRole("button")).toBeNull();
  });

  it("show the one closest to learned before the first is, and how it works before any is right", () => {
    right(0, 0);
    expect(show()).toHaveTextContent("1 mistake so far");
    expect(show()).toHaveTextContent("Get a mistake right three times and it's learned.");
    right(1, 1);
    right(2, 2);
    expect(show()).toHaveTextContent("Closest to learned");
    expect(show()).toHaveTextContent("Right twice");
  });

  it("become a medal once ten or more are all learned", () => {
    for (let i = 0; i < 9; i++) right(i, 3);
    expect(show()).toHaveTextContent("All learned so far");
    expect(screen.queryByRole("button", { name: "Spin the medal" })).toBeNull();

    right(9, 3, "2026-12-27");
    const region = show()!;
    expect(within(region).getByRole("button", { name: "Spin the medal" })).toHaveTextContent("10");
    expect(region).toHaveTextContent("Every mistake learned");
    expect(region).toHaveTextContent("10 mistakes. The last one on Dec 27.");

    // A new one opens the rings again
    right(10, 0);
    expect(rings(show()!)).toEqual(["10right at least once", "10right twice", "10learned"]);
    expect(screen.queryByRole("button", { name: "Spin the medal" })).toBeNull();
  });

  it("close first, and then turn into the medal, only the first time it is seen", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    for (let i = 0; i < 10; i++) right(i, 3);
    const medal = () => screen.queryByRole("button", { name: "Spin the medal" });
    show();
    expect(medal()).toBeNull();
    act(() => void vi.advanceTimersByTime(2500));
    expect(medal()).toBeInTheDocument();
    fireEvent.click(medal()!);

    show();
    expect(medal()).toBeInTheDocument();
    // More learned than the last time: it is worth showing again
    right(10, 3);
    show();
    expect(medal()).toBeNull();
  });
});
