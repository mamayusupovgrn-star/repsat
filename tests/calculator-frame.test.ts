import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import page from "../public/calculator.html?raw";
import code from "../public/calculator.js?raw";

/** Stands in for the calculator Desmos's script would build */
function fakeDesmos() {
  const on: Record<string, () => void> = {};
  const calculator = {
    isAnyExpressionSelected: false,
    getState: vi.fn(() => ({ expressions: "now" })),
    setState: vi.fn(),
    setBlank: vi.fn(),
    observeEvent: vi.fn((name: string, callback: () => void) => void (on[name] = callback)),
    observe: vi.fn((name: string, callback: () => void) => void (on[name] = callback)),
    updateSettings: vi.fn(),
    focusFirstExpression: vi.fn(),
  };
  return { on, calculator, GraphingCalculator: vi.fn(() => calculator) };
}

/** Runs the frame's script by itself, in a page of its own, with the site as `parent` */
function open() {
  const inside = document.implementation.createHTMLDocument();
  inside.body.innerHTML = '<div id="calculator"></div>';
  const site = { postMessage: vi.fn() };
  const room = Object.assign(new EventTarget(), { Desmos: undefined as unknown });
  new Function("parent", "window", "document", "location", code)(site, room, inside, { href: "https://site.test/calculator.html" });
  const tell = (data: unknown, source: unknown = site) =>
    room.dispatchEvent(Object.assign(new Event("message"), { data, source }));
  const script = () => inside.querySelector<HTMLScriptElement>('script[src^="https://www.desmos.com/api/"]');
  return { inside, site, room, tell, script, said: () => site.postMessage.mock.calls.map(([message]) => message) };
}

describe("the calculator's frame", () => {
  let desmos: ReturnType<typeof fakeDesmos>;
  beforeEach(() => void (desmos = fakeDesmos()));
  afterEach(() => vi.restoreAllMocks());

  const started = (graph: unknown = null) => {
    const frame = open();
    frame.tell({ type: "start", key: "a key", graph });
    frame.room.Desmos = desmos;
    frame.script()!.dispatchEvent(new Event("load"));
    return frame;
  };

  it("has no script written into its page, which its rules would block", () => {
    expect(page.match(/<script[^>]*>/g)).toEqual(['<script src="/calculator.js">']);
  });

  it("lets the calculator's box take the focus: with none anywhere, Desmos keeps the next Escape to itself", () => {
    expect(page).toContain('<div id="calculator" tabindex="-1"></div>');
  });

  it("says it is there, to the site and nobody else, and waits", () => {
    const { site, script } = open();
    expect(site.postMessage).toHaveBeenCalledWith({ type: "here" }, "https://site.test");
    expect(script()).toBeNull();
  });

  it("loads Desmos with the key it is given, once", () => {
    const { tell, script, inside } = open();
    tell({ type: "start", key: "a key", graph: null });
    tell({ type: "start", key: "a key", graph: null });
    expect(script()!.src).toBe("https://www.desmos.com/api/v1.11/calculator.js?apiKey=a%20key");
    expect(inside.querySelectorAll("script")).toHaveLength(1);
  });

  it("takes orders from the site only", () => {
    const { tell, script } = open();
    tell({ type: "start", key: "a key", graph: null }, {});
    tell(null);
    tell({ type: "unknown" });
    expect(script()).toBeNull();
  });

  it("builds the calculator without pictures, folders, notes or links, and says it is ready", () => {
    const { said, inside } = started();
    expect(desmos.GraphingCalculator).toHaveBeenCalledWith(inside.getElementById("calculator"), {
      border: false, images: false, folders: false, notes: false, links: false, pasteGraphLink: false,
    });
    expect(desmos.calculator.setState).not.toHaveBeenCalled();
    expect(said()).toEqual([{ type: "here" }, { type: "ready" }]);
  });

  it("puts the student's graph back before it listens for changes", () => {
    started({ expressions: "before" });
    expect(desmos.calculator.setState).toHaveBeenCalledWith({ expressions: "before" });
    expect(desmos.calculator.setState.mock.invocationCallOrder[0]).toBeLessThan(desmos.calculator.observeEvent.mock.invocationCallOrder[0]);
  });

  it("says when Desmos can't be reached", () => {
    const { tell, script, said } = open();
    tell({ type: "start", key: "a key", graph: null });
    script()!.dispatchEvent(new Event("error"));
    expect(said()).toContainEqual({ type: "failed" });
  });

  it("sends the graph as it changes, and whether a line is being typed", () => {
    const { said } = started();
    desmos.on.change();
    desmos.calculator.isAnyExpressionSelected = true;
    desmos.on.isAnyExpressionSelected();
    expect(said().slice(2)).toEqual([{ type: "graph", graph: { expressions: "now" } }, { type: "typing", on: true }]);
  });

  it("hides and shows the graph, and puts the cursor in the first line, when told", () => {
    const { tell } = started();
    tell({ type: "graphpaper", shown: false });
    expect(desmos.calculator.updateSettings).toHaveBeenCalledWith({ graphpaper: false, zoomButtons: false });
    tell({ type: "focus" });
    expect(desmos.calculator.focusFirstExpression).toHaveBeenCalledTimes(1);
  });

  it("changes to another graph, or none, when told", () => {
    const { tell } = started();
    tell({ type: "graph", graph: { expressions: "other" } });
    expect(desmos.calculator.setState).toHaveBeenCalledWith({ expressions: "other" });
    tell({ type: "graph", graph: null });
    expect(desmos.calculator.setBlank).toHaveBeenCalledTimes(1);
  });

  it("passes on a press, and Escape unless Desmos used it", () => {
    const { inside, said } = started();
    inside.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    const escape = () => new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    inside.body.dispatchEvent(escape());
    const used = escape();
    used.preventDefault();
    inside.body.dispatchEvent(used);
    inside.body.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    expect(said().slice(2)).toEqual([{ type: "press" }, { type: "escape" }]);
  });
});
