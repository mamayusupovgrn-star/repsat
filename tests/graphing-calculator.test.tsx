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

const frame = () => document.querySelector<HTMLIFrameElement>('iframe[src="/calculator.html"]');

/** What the site sends into the calculator's frame, newest last */
function listen() {
  return vi.spyOn(frame()!.contentWindow!, "postMessage").mockImplementation(() => {});
}

/** The frame tells the site something, or (from: null) somebody else does */
async function hear(data: unknown, from: MessageEventSource | null = frame()!.contentWindow) {
  await act(async () => {
    window.dispatchEvent(new MessageEvent("message", { data, source: from }));
  });
}

const GRAPH = { version: 11, expressions: { list: [{ id: "1", latex: "y=x^2" }] } };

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
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("asks Desmos for nothing until the student opens the calculator", () => {
    render(panel(false, { current: null }));

    expect(frame()).toBeNull();
  });

  it("runs Desmos's code in a sealed frame, away from the student's sign-in and progress", () => {
    render(panel(true, { current: null }));

    // With allow-same-origin the frame could read everything the site keeps in the browser
    expect(frame()).toHaveAttribute("sandbox", "allow-scripts");
    expect(document.querySelector('script[src*="desmos"]')).toBeNull();
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveTextContent("Loading the calculator");
  });

  it("gives the frame the site's key and the student's graph once it is there", async () => {
    render(panel(true, { current: GRAPH }));
    const sent = listen();

    await hear({ type: "here" });

    expect(sent).toHaveBeenCalledWith({ type: "start", key: "test-desmos-key", graph: GRAPH }, "*");
  });

  it("shows the calculator when it is ready", async () => {
    render(panel(true, { current: null }));

    await hear({ type: "ready" });

    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toContainElement(frame());
    expect(screen.queryByText(/Loading the calculator/)).toBeNull();
  });

  it("keeps the calculator while it is closed, so it opens again at once with the student's graph in it", async () => {
    const graph = { current: null as unknown };
    const view = render(panel(true, graph));
    await hear({ type: "here" });
    await hear({ type: "ready" });
    await hear({ type: "graph", graph: GRAPH });
    const first = frame();

    view.rerender(panel(false, graph));
    expect(screen.queryByRole("region", { name: "Graphing Calculator" })).toBeNull();
    expect(document.querySelector("[data-floating-panel]")).toBeNull();
    const sent = listen();

    view.rerender(panel(true, graph));
    expect(frame()).toBe(first);
    expect(screen.queryByText(/Loading the calculator/)).toBeNull();
    expect(sent).not.toHaveBeenCalled();
    expect(graph.current).toBe(GRAPH);
  });

  it("doesn't show an old graph when the run was started over while the calculator was closed", async () => {
    const graph = { current: null as unknown };
    const view = render(panel(true, graph));
    await hear({ type: "here" });
    await hear({ type: "ready" });
    await hear({ type: "graph", graph: GRAPH });
    view.rerender(panel(false, graph));
    graph.current = null;
    const sent = listen();

    view.rerender(panel(true, graph));

    expect(sent).toHaveBeenCalledWith({ type: "graph", graph: null }, "*");
  });

  it("starts afresh when it was closed before the calculator came", async () => {
    const graph = { current: GRAPH as unknown };
    const view = render(panel(true, graph));
    await hear({ type: "here" });
    view.rerender(panel(false, graph));
    expect(frame()).toBeNull();

    view.rerender(panel(true, graph));
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveTextContent("Loading the calculator");
    const sent = listen();
    await hear({ type: "here" });
    expect(sent).toHaveBeenCalledWith({ type: "start", key: "test-desmos-key", graph: GRAPH }, "*");
  });

  it("listens to the calculator's frame only", async () => {
    const graph = { current: null as unknown };
    render(panel(true, graph));

    await hear({ type: "graph", graph: GRAPH }, window);
    await hear({ type: "failed" }, null);
    await hear(null);
    await hear("graph");

    expect(graph.current).toBeNull();
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toBeInTheDocument();
  });

  it("falls back to the built-in calculator when Desmos can't be reached", async () => {
    render(panel(true, { current: null }));

    await hear({ type: "failed" });

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Scientific Calculator" })).toHaveTextContent(
      "The graphing calculator needs an internet connection.",
    );
  });

  it("falls back soon when the frame itself didn't arrive, as without a connection", async () => {
    vi.useFakeTimers();
    render(panel(true, { current: null }));

    // The browser's own "no connection" page loads in its place, and says nothing
    await act(async () => {
      frame()!.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(1500);
    });
    vi.useRealTimers();

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
  });

  it("waits for Desmos when the frame is there and the connection is slow", async () => {
    vi.useFakeTimers();
    render(panel(true, { current: null }));
    await hear({ type: "here" });

    await act(async () => {
      frame()!.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(8000);
    });

    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveTextContent("Loading the calculator");
  });

  it("keeps a calculator that is ready, however long it is open", async () => {
    vi.useFakeTimers();
    render(panel(true, { current: null }));
    await hear({ type: "here" });
    await hear({ type: "ready" });

    await act(async () => {
      vi.advanceTimersByTime(60000);
    });

    expect(frame()).not.toBeNull();
  });

  it("treats a press or Escape in the frame as one on the panel", async () => {
    const raised = vi.fn();
    const closed = vi.fn();
    render(
      <GraphingCalculator
        isOpen
        state={INITIAL_CALCULATOR_STATE}
        onStateChange={() => {}}
        graph={{ current: null }}
        onClose={closed}
        onBringToFront={raised}
      />,
    );
    await hear({ type: "ready" });

    await hear({ type: "press" });
    expect(raised).toHaveBeenCalledTimes(1);
    expect(closed).not.toHaveBeenCalled();

    await hear({ type: "escape" });
    expect(closed).toHaveBeenCalledTimes(1);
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
    await hear({ type: "failed" });
    expect(frame()).toBeNull();

    view.rerender(panel(false, graph));
    view.rerender(panel(true, graph));

    expect(frame()).not.toBeNull();
  });

  it("is the built-in calculator, with no note, on a build with no Desmos key", async () => {
    setting.key = "";
    render(panel(true, { current: null }));

    expect(await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(frame()).toBeNull();
    expect(screen.queryByText(/needs an internet connection/)).toBeNull();
  });

  it("puts the cursor in an empty calculator, ready to type", async () => {
    render(panel(true, { current: null }));
    const sent = listen();
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveFocus();
    // A browser gives no focus to a frame that is still hidden behind "Loading"
    const wasHidden = vi.fn();
    const focus = frame()!.focus.bind(frame()!);
    frame()!.focus = () => {
      wasHidden(frame()!.classList.contains("invisible"));
      focus();
    };

    await hear({ type: "ready" });

    expect(wasHidden).toHaveBeenCalledWith(false);
    expect(frame()).toHaveFocus();
    expect(sent).toHaveBeenCalledWith({ type: "focus" }, "*");
  });

  it("leaves the cursor alone when the student went back to the question while it loaded", async () => {
    render(
      <>
        <input aria-label="Your Answer" />
        {panel(true, { current: null })}
      </>,
    );
    const sent = listen();
    screen.getByLabelText("Your Answer").focus();

    await hear({ type: "ready" });

    expect(sent).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Your Answer")).toHaveFocus();
  });

  it("does not put the cursor into a graph the student already made", async () => {
    render(panel(true, { current: GRAPH }));
    await hear({ type: "here" });
    const sent = listen();

    await hear({ type: "ready" });

    expect(sent).not.toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toHaveFocus();
  });

  it("keeps its right edge in place when it is made larger and smaller again", async () => {
    window.innerWidth = 1366;
    render(panel(true, { current: null }));
    await hear({ type: "ready" });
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
      render(panel(true, { current: null }));
      await hear({ type: "ready" });
      const sent = listen();
      await hear({ type: "typing", on: true });
      return sent;
    }
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it("gives a phone's graph room to the line and the keypad, and has a button to see the graph", async () => {
      const sent = await type(390, true);
      expect(sent).toHaveBeenLastCalledWith({ type: "graphpaper", shown: false }, "*");

      act(() => screen.getByRole("button", { name: "Show graph" }).click());
      expect(sent).toHaveBeenLastCalledWith({ type: "graphpaper", shown: true }, "*");
      expect(screen.queryByRole("button", { name: "Show graph" })).not.toBeInTheDocument();
    });

    it("shows the graph again when the student taps the question", async () => {
      const sent = await type(390, true);
      await hear({ type: "typing", on: false });
      expect(sent).toHaveBeenLastCalledWith({ type: "graphpaper", shown: true }, "*");
    });

    it.each([
      ["a tablet, where the graph is beside the lines", 820, true],
      ["a computer, which has its own keyboard", 390, false],
    ])("keeps the graph on %s", async (_, width, touch) => {
      const sent = await type(width, touch);
      expect(sent).not.toHaveBeenCalled();
      expect(screen.queryByRole("button", { name: "Show graph" })).not.toBeInTheDocument();
    });
  });

  it("can be made larger and smaller", async () => {
    render(panel(true, { current: null }));
    await hear({ type: "ready" });
    const region = screen.getByRole("region", { name: "Graphing Calculator" });
    const before = region.style.width;

    act(() => screen.getByRole("button", { name: "Make the calculator larger" }).click());

    expect(region.style.width).not.toBe(before);
    expect(screen.getByRole("button", { name: "Make the calculator smaller" })).toBeInTheDocument();
  });
});
