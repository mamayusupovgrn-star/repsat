import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { FULL_TOPICS } from "./full-topics";

// A build with no Desmos key, so the calculator is the built-in one. Its panel is placed by the same code
const math = FULL_TOPICS.filter((topic) => topic.section === "math").flatMap((topic) => topic.questions);
const plain = math.find((question) => !question.assets?.length)!;
const withFigure = math.find((question) => question.assets?.length)!;

const body = () => document.querySelector<HTMLElement>(".a-test-body")!;
const button = () => screen.getByRole("button", { name: "Calculator" });
const panel = () => screen.findByRole("region", { name: "Scientific Calculator" });

function resize(width: number) {
  window.innerWidth = width;
  fireEvent(window, new Event("resize"));
}

async function open(question: (typeof math)[number], width: number) {
  window.innerWidth = width;
  render(<PracticePlayer title="Practice" questions={[question]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
  fireEvent.click(button());
  return panel();
}

function drag(region: HTMLElement, by: number) {
  const bar = region.firstElementChild!;
  fireEvent.pointerDown(bar, { clientX: 1000, clientY: 90, button: 0 });
  fireEvent(window, new MouseEvent("pointermove", { clientX: 1000 + by, clientY: 90 }));
  fireEvent(window, new MouseEvent("pointerup"));
}

describe("a question beside the open calculator", () => {
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);
  const before = window.innerWidth;
  beforeEach(() => {
    window.innerWidth = 1366;
  });
  afterEach(() => {
    cleanup();
    window.innerWidth = before;
  });

  it("moves out from under it, and back when it closes", async () => {
    const region = await open(plain, 1366);
    const left = parseFloat(region.style.left);

    expect(body().style.marginRight).toBe(`${1366 - left}px`);

    fireEvent.click(button());
    expect(body().style.marginRight).toBe("");
  });

  it("stays where it is on a wide screen, where nothing is covered", async () => {
    await open(plain, 1920);

    expect(body().style.marginRight).toBe("");
  });

  it("goes to the other side when the calculator is dragged there", async () => {
    const region = await open(plain, 1366);
    drag(region, -2000);

    expect(body().style.marginRight).toBe("");
    expect(body().style.marginLeft).toBe(`${parseFloat(region.style.left) + parseFloat(region.style.width)}px`);
  });

  it("follows the window's width", async () => {
    const region = await open(plain, 1366);
    resize(1240);

    expect(body().style.marginRight).toBe(`${1240 - parseFloat(region.style.left)}px`);
  });

  it("puts the figure above the question when there is no room for two columns", async () => {
    await open(withFigure, 1280);
    expect(body()).toHaveAttribute("data-stacked", "true");

    fireEvent.click(button());
    expect(body()).toHaveAttribute("data-stacked", "false");
  });

  it("does not move on a phone or a narrow tablet, where there is nowhere to go", async () => {
    await open(plain, 390);
    expect(body().style.marginRight).toBe("");

    resize(800);
    expect(body().style.marginRight).toBe("");
  });
});

describe("a question beside the reference sheet", () => {
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);
  const before = window.innerWidth;
  afterEach(() => {
    cleanup();
    window.innerWidth = before;
  });

  function openSheet(question: (typeof math)[number], width: number) {
    window.innerWidth = width;
    render(<PracticePlayer title="Practice" questions={[question]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole("button", { name: "Reference" }));
    return screen.getByRole("region", { name: "Math Reference Sheet" });
  }

  it("moves out from under it, and back when it closes", () => {
    const sheet = openSheet(plain, 1366);
    expect(body().style.marginRight).toBe(`${1366 - parseFloat(sheet.style.left)}px`);

    fireEvent.click(screen.getByRole("button", { name: "Reference" }));
    expect(body().style.marginRight).toBe("");
  });

  it("stands between the question and the calculator when both are open on a laptop", async () => {
    const sheet = openSheet(plain, 1366);
    fireEvent.click(button());
    const calculator = await panel();
    const left = parseFloat(sheet.style.left);

    expect(left + parseFloat(sheet.style.width)).toBeLessThan(parseFloat(calculator.style.left));
    expect(left).toBeGreaterThanOrEqual(400);
    expect(body().style.marginRight).toBe(`${1366 - left}px`);
    expect(screen.getByRole("heading", { name: "Circle" })).toBeVisible();
    expect(screen.getByLabelText("Calculator expression")).toBeVisible();
  });

  it("folds the one behind to its title bar where they don't fit side by side", async () => {
    const sheet = openSheet(plain, 1024);
    fireEvent.click(button());
    const calculator = await panel();

    // The calculator was opened last. The sheet's bar stays in view above it
    expect(screen.getByLabelText("Calculator expression")).toBeVisible();
    expect(screen.getByRole("button", { name: "Expand Math Reference Sheet" })).toBeVisible();
    expect(parseFloat(calculator.style.top)).toBeGreaterThanOrEqual(parseFloat(sheet.style.top) + 50);

    fireEvent.click(screen.getByRole("heading", { name: "Math Reference Sheet" }));
    expect(screen.getByRole("button", { name: "Minimize Math Reference Sheet" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Expand Scientific Calculator" })).toBeVisible();
    expect(parseFloat(sheet.style.top)).toBeGreaterThanOrEqual(parseFloat(calculator.style.top) + 50);

    fireEvent.click(screen.getByRole("button", { name: "Expand Scientific Calculator" }));
    expect(screen.getByLabelText("Calculator expression")).toBeVisible();
  });

  it("has the question between the two on a wide screen", async () => {
    const sheet = openSheet(withFigure, 1920);
    fireEvent.click(button());
    const calculator = await panel();

    expect(body().style.marginLeft).toBe(`${parseFloat(sheet.style.left) + parseFloat(sheet.style.width)}px`);
    expect(body().style.marginRight).toBe(`${1920 - parseFloat(calculator.style.left)}px`);
  });
});

describe("the calculator from the keyboard", () => {
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);
  afterEach(cleanup);

  it("puts the cursor in the calculator when it opens, and back on its button when it closes", async () => {
    window.innerWidth = 1366;
    render(<PracticePlayer title="Practice" questions={[plain]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
    button().focus();
    fireEvent.click(button());
    await panel();
    expect(screen.getByLabelText("Calculator expression")).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "Close Scientific Calculator" }));
    expect(button()).toHaveFocus();

    fireEvent.click(button());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(button()).toHaveFocus();
  });

  it("does the same for the reference sheet", () => {
    render(<PracticePlayer title="Practice" questions={[plain]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
    const reference = screen.getByRole("button", { name: /^Reference/ });
    reference.focus();
    fireEvent.click(reference);
    expect(screen.getByRole("region", { name: "Math Reference Sheet" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(reference).toHaveFocus();
  });
});
