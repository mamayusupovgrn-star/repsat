import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { MathText } from "../src/components/exam/MathText";
import { TestTitle } from "../src/components/exam/TestTitle";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { FloatingPanel } from "../src/components/tools/FloatingPanel";
import { HighlightPopover } from "../src/components/tools/HighlightPopover";
import { FULL_TOPICS } from "./full-topics";

const plain = FULL_TOPICS.filter((topic) => topic.section === "math")
  .flatMap((topic) => topic.questions)
  .find((question) => !question.assets?.length)!;

const before = { width: window.innerWidth, height: window.innerHeight };

function turn(width: number, height: number) {
  window.innerWidth = width;
  window.innerHeight = height;
  fireEvent(window, new Event("resize"));
}

/** Every panel is this tall and the bottom bar 72: jsdom has no layout */
function layout(panel: number) {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    if (this.matches("[data-floating-panel]")) return panel;
    return this.matches(".a-test-foot") ? 72 : 0;
  });
}

function drag(region: HTMLElement, dx: number, dy: number) {
  fireEvent.pointerDown(region.firstElementChild!, { clientX: 700, clientY: 90, button: 0 });
  fireEvent(window, new MouseEvent("pointermove", { clientX: 700 + dx, clientY: 90 + dy }));
  fireEvent(window, new MouseEvent("pointerup"));
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.innerWidth = before.width;
  window.innerHeight = before.height;
});

describe("the calculator on an upright tablet or a phone", () => {
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);

  async function open() {
    render(<PracticePlayer title="Practice" questions={[plain]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    return screen.findByRole("region", { name: "Scientific Calculator" });
  }
  const room = () => document.querySelector<HTMLElement>(".a-test")!.style.getPropertyValue("--dock");

  it.each([
    ["a phone", 390, 844],
    ["a small tablet", 744, 1030],
    ["a tablet", 820, 1106],
  ])("sits on the bottom bar of %s, and the question gets the space above it", async (_, width, height) => {
    layout(400);
    turn(width, height);
    const region = await open();

    expect(region.style.bottom).toBe("72px");
    expect(region.style.left).toBe("");
    expect(room()).toBe("400px");

    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    expect(room()).toBe("0px");
  });

  it("keeps the reference sheet's title bar above it, and a press on that swaps the two", async () => {
    layout(400);
    turn(390, 844);
    const calculator = await open();
    fireEvent.click(screen.getByRole("button", { name: "Reference" }));
    const sheet = screen.getByRole("region", { name: "Math Reference Sheet" });

    // The sheet was opened last. The calculator is only its bar, on top of the sheet, and the question ends above both
    expect(sheet.style.bottom).toBe("72px");
    expect(calculator.style.bottom).toBe("472px");
    expect(screen.queryByLabelText("Calculator expression")).not.toBeVisible();
    expect(room()).toBe("800px");

    fireEvent.click(screen.getByRole("heading", { name: "Scientific Calculator" }));
    expect(calculator.style.bottom).toBe("72px");
    expect(sheet.style.bottom).toBe("472px");
    expect(screen.getByLabelText("Calculator expression")).toBeVisible();
  });

  it("stays under the list of questions, which opens from the bottom bar", async () => {
    turn(820, 1106);
    expect(Number((await open()).style.zIndex)).toBeLessThan(20);
  });

  it("stays open when Escape closes the list of questions over it", async () => {
    turn(820, 1106);
    render(<PracticePlayer title="Practice" questions={[plain, { ...plain, id: "second" }]} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    await screen.findByRole("region", { name: "Scientific Calculator" });
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 2" }));

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Questions" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Scientific Calculator" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("region", { name: "Scientific Calculator" })).not.toBeInTheDocument();
  });

  it("goes beside the question when the tablet is turned, and back", async () => {
    turn(820, 1106);
    const region = await open();

    turn(1180, 746);
    expect(parseFloat(region.style.left) + parseFloat(region.style.width)).toBe(1180 - 24);
    expect(region.style.bottom).toBe("");
    expect(room()).toBe("0px");

    turn(820, 1106);
    expect(region.style.left).toBe("");
  });

  it("goes back to where the student put it", async () => {
    turn(1180, 746);
    const region = await open();
    drag(region, -300, 120);
    const put = [region.style.left, region.style.top];

    turn(820, 1106);
    turn(1180, 746);
    expect([region.style.left, region.style.top]).toEqual(put);
  });

  it("floats on a phone on its side, where there is no height to share", async () => {
    turn(844, 390);
    expect((await open()).style.left).not.toBe("");
  });
});

describe("a floating panel", () => {
  const panel = (width: number) => (
    <FloatingPanel title="Tool" isOpen defaultWidth={width} onClose={() => {}}>
      body
    </FloatingPanel>
  );

  it("can be dragged with a finger: the browser does not take the move for a scroll", () => {
    turn(1180, 746);
    render(panel(560));
    expect(screen.getByRole("region", { name: "Tool" }).firstElementChild).toHaveClass("touch-none");
  });

  it("moves up when it is made larger near the bottom, so all of it stays in view", () => {
    turn(1180, 746);
    layout(300);
    const { rerender } = render(panel(560));
    const region = screen.getByRole("region", { name: "Tool" });
    drag(region, -100, 500);
    expect(parseFloat(region.style.top)).toBeGreaterThan(400);

    layout(600);
    act(() => rerender(panel(900)));
    expect(parseFloat(region.style.top)).toBe(746 - 600 - 8);
  });
});

describe("the title in the bar", () => {
  it("can lose its middle, never the module's number", () => {
    const { container } = render(<TestTitle title="Practice test · Reading and Writing · Module 1" />);
    // A screen reader hears all of it, whatever the bar shows
    expect(container.querySelector(".sr-only")).toHaveTextContent("Practice test · Reading and Writing · Module 1");
    expect(container.querySelector(".a-title")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".a-title-lead")).toHaveTextContent("Practice test ·");
    expect(container.querySelector(".a-title-end")).toHaveTextContent("· Module 1");
  });

  it("leaves a title of one part alone", () => {
    const { container } = render(<TestTitle title="Words in Context" />);
    expect(container.innerHTML).toBe("Words in Context");
  });
});

it("has finger-sized buttons for highlights on a touch screen", () => {
  render(
    <HighlightPopover
      mode="edit"
      anchorRect={{ top: 10, left: 10, bottom: 30, right: 90 }}
      initialColor="yellow"
      initialNote=""
      onSave={() => {}}
      onCancel={() => {}}
      onDelete={() => {}}
    />,
  );
  const buttons = within(screen.getByRole("dialog")).getAllByRole("button");
  expect(buttons).toHaveLength(8);
  for (const button of buttons) expect(button.className).toMatch(/pointer-coarse:(h-11|min-h-11)/);
});

it("leaves the space around a line of math to the page, so two in one answer sit close together", () => {
  const { container } = render(<MathText text="$$x + y = 1$$ $$x - y = 5$$" />);
  const lines = [...container.querySelectorAll<HTMLElement>(".math-line")];
  expect(lines).toHaveLength(2);
  expect(lines[0].style.margin).toBe("");
});
