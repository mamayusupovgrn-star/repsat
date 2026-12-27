import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { INITIAL_CALCULATOR_STATE } from "../src/components/tools/calculator-state";

// The build's own setting is empty in tests (vite.config.ts), so each test chooses the key it runs with
const setting = vi.hoisted(() => ({ key: "test-desmos-key" }));
vi.mock("../src/config/desmos", () => ({
  get DESMOS_KEY() {
    return setting.key;
  },
  get CALCULATOR_NAME() {
    return setting.key ? "Graphing Calculator" : "Scientific Calculator";
  },
}));

import { GraphingCalculator } from "../src/components/tools/GraphingCalculator";

const SCRIPT = 'script[src^="https://www.desmos.com/api/"]';

/** Stands in for the calculator Desmos's script would build */
function fakeDesmos() {
  const calculator = {
    state: { version: 11, expressions: { list: [{ id: "1", latex: "y=x^2" }] } } as unknown,
    onChange: () => {},
    getState: vi.fn(() => calculator.state),
    setState: vi.fn(),
    observeEvent: vi.fn((_name: string, callback: () => void) => {
      calculator.onChange = callback;
    }),
    isAnyExpressionSelected: false,
    onSelect: () => {},
    observe: vi.fn((_name: string, callback: () => void) => {
      calculator.onSelect = callback;
    }),
    updateSettings: vi.fn(),
    focusFirstExpression: vi.fn(),
    destroy: vi.fn(),
  };
  const api = { GraphingCalculator: vi.fn(() => calculator) };
  return { api, calculator };
}

function panel(isOpen: boolean, graph: { current: unknown }) {
  return (
    <GraphingCalculator
      isOpen={isOpen}
      state={INITIAL_CALCULATOR_STATE}
      onStateChange={() => {}}
      graph={graph}
      onClose={() => {}}
    />
  );
}

/** What the browser does when Desmos's script arrives, or does not */
async function finishScript(outcome: "load" | "error", api?: unknown) {
  await act(async () => {
    if (api) (window as { Desmos?: unknown }).Desmos = api;
    document.querySelector(SCRIPT)!.dispatchEvent(new Event(outcome));
  });
}

describe("the graphing calculator", () => {
  // The built-in calculator brings a large math library. Loaded once here, with time to spare,
  // so a busy machine can't make the fallback tests run out of time while it loads
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);

  beforeEach(() => {
    setting.key = "test-desmos-key";
  });

  afterEach(() => {
    cleanup();
    // A request still on its way is told it failed, so the next test starts with a loader that has nothing pending
    document.querySelectorAll(SCRIPT).forEach((script) => script.dispatchEvent(new Event("error")));
    delete (window as { Desmos?: unknown }).Desmos;
    vi.useRealTimers();
  });

  it("asks Desmos for nothing until the student opens the calculator", () => {
    render(panel(false, { current: null }));

    expect(document.querySelector(SCRIPT)).toBeNull();
  });

  it("loads Desmos with the site's key when the calculator opens", () => {
    render(panel(true, { current: null }));

    const scripts = document.querySelectorAll<HTMLScriptElement>(SCRIPT);
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe("https://www.desmos.com/api/v1.11/calculator.js?apiKey=test-desmos-key");
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveTextContent("Loading the calculator");
  });

  it("puts the Desmos calculator in the panel once it arrives", async () => {
    const { api } = fakeDesmos();
    render(panel(true, { current: null }));

    await finishScript("load", api);

    expect(api.GraphingCalculator).toHaveBeenCalledTimes(1);
    const [element] = api.GraphingCalculator.mock.calls[0] as unknown as [HTMLElement];
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toContainElement(element);
    expect(screen.queryByText(/Loading the calculator/)).toBeNull();
  });

  it("brings the student's graph back after the panel is closed and reopened", async () => {
    const { api, calculator } = fakeDesmos();
    const graph = { current: null as unknown };
    const view = render(panel(true, graph));
    await finishScript("load", api);
    expect(calculator.setState).not.toHaveBeenCalled();

    act(() => calculator.onChange());
    view.rerender(panel(false, graph));
    expect(calculator.destroy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("region", { name: "Graphing Calculator" })).toBeNull();

    view.rerender(panel(true, graph));
    expect(api.GraphingCalculator).toHaveBeenCalledTimes(2);
    expect(calculator.setState).toHaveBeenCalledWith(calculator.state);
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
  });

  it("falls back to the built-in calculator when Desmos can't be reached", async () => {
    render(panel(true, { current: null }));

    await finishScript("error");

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Scientific Calculator" })).toHaveTextContent(
      "The graphing calculator needs an internet connection.",
    );
  });

  it("falls back when Desmos doesn't answer in time", async () => {
    vi.useFakeTimers();
    render(panel(true, { current: null }));

    await act(async () => {
      vi.advanceTimersByTime(12000);
    });
    vi.useRealTimers();

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
  });

  it("tries Desmos again the next time the calculator is opened", async () => {
    const graph = { current: null };
    const view = render(panel(true, graph));
    await finishScript("error");
    expect(document.querySelector(SCRIPT)).toBeNull();

    view.rerender(panel(false, graph));
    view.rerender(panel(true, graph));

    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
  });

  it("is the built-in calculator, with no note, on a build with no Desmos key", async () => {
    setting.key = "";
    render(panel(true, { current: null }));

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(document.querySelector(SCRIPT)).toBeNull();
    expect(screen.queryByText(/needs an internet connection/)).toBeNull();
  });

  it("puts the cursor in an empty calculator, ready to type", async () => {
    const { api, calculator } = fakeDesmos();
    render(panel(true, { current: null }));
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveFocus();

    await finishScript("load", api);

    expect(calculator.focusFirstExpression).toHaveBeenCalledTimes(1);
  });

  it("leaves the cursor alone when the student went back to the question while it loaded", async () => {
    const { api, calculator } = fakeDesmos();
    render(
      <>
        <input aria-label="Your Answer" />
        {panel(true, { current: null })}
      </>,
    );
    screen.getByLabelText("Your Answer").focus();

    await finishScript("load", api);

    expect(calculator.focusFirstExpression).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Your Answer")).toHaveFocus();
  });

  it("does not put the cursor into a graph the student already made", async () => {
    const { api, calculator } = fakeDesmos();
    render(panel(true, { current: calculator.state }));

    await finishScript("load", api);

    expect(calculator.focusFirstExpression).not.toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveFocus();
  });

  it("keeps its right edge in place when it is made larger and smaller again", async () => {
    const { api } = fakeDesmos();
    window.innerWidth = 1366;
    render(panel(true, { current: null }));
    await finishScript("load", api);
    const region = screen.getByRole("region", { name: "Graphing Calculator" });
    const before = region.style.left;

    act(() => screen.getByRole("button", { name: "Make the calculator larger" }).click());
    act(() => screen.getByRole("button", { name: "Make the calculator smaller" }).click());

    expect(region.style.left).toBe(before);
    window.innerWidth = 1024;
  });

  describe("while the student types", () => {
    /** Desmos is this wide, and the screen is touched or used with a mouse */
    async function type(width: number, touch: boolean) {
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width);
      vi.stubGlobal("matchMedia", (query: string) => ({ matches: touch && query === "(pointer: coarse)" }));
      const { api, calculator } = fakeDesmos();
      render(panel(true, { current: null }));
      await finishScript("load", api);
      act(() => {
        calculator.isAnyExpressionSelected = true;
        calculator.onSelect();
      });
      return calculator;
    }
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it("gives a phone's graph room to the line and the keypad, and has a button to see the graph", async () => {
      const calculator = await type(390, true);
      expect(calculator.updateSettings).toHaveBeenLastCalledWith({ graphpaper: false, zoomButtons: false });

      act(() => screen.getByRole("button", { name: "Show graph" }).click());
      expect(calculator.updateSettings).toHaveBeenLastCalledWith({ graphpaper: true, zoomButtons: true });
      expect(screen.queryByRole("button", { name: "Show graph" })).not.toBeInTheDocument();
    });

    it("shows the graph again when the student taps the question", async () => {
      const calculator = await type(390, true);
      act(() => {
        calculator.isAnyExpressionSelected = false;
        calculator.onSelect();
      });
      expect(calculator.updateSettings).toHaveBeenLastCalledWith({ graphpaper: true, zoomButtons: true });
    });

    it.each([
      ["a tablet, where the graph is beside the lines", 820, true],
      ["a computer, which has its own keyboard", 390, false],
    ])("keeps the graph on %s", async (_, width, touch) => {
      const calculator = await type(width, touch);
      expect(calculator.updateSettings).not.toHaveBeenCalled();
      expect(screen.queryByRole("button", { name: "Show graph" })).not.toBeInTheDocument();
    });
  });

  it("can be made larger and smaller", async () => {
    const { api } = fakeDesmos();
    render(panel(true, { current: null }));
    await finishScript("load", api);
    const region = screen.getByRole("region", { name: "Graphing Calculator" });
    const before = region.style.width;

    act(() => screen.getByRole("button", { name: "Make the calculator larger" }).click());

    expect(region.style.width).not.toBe(before);
    expect(screen.getByRole("button", { name: "Make the calculator smaller" })).toBeInTheDocument();
  });
});
