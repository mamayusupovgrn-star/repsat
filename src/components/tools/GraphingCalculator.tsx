import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { DESMOS_KEY } from "../../config/desmos";
import { LoadingMark } from "../app/LoadingMark";
import { FloatingPanel } from "./FloatingPanel";
import type { ScientificCalculatorProps } from "./ScientificCalculator";

// The built-in calculator brings the math library with it, so it loads only when Desmos can't be used
const ScientificCalculator = lazy(() =>
  import("./ScientificCalculator").then((m) => ({ default: m.ScientificCalculator })),
);

export interface GraphingCalculatorProps extends ScientificCalculatorProps {
  /** The student's graph. Kept by the run, so it outlives the panel and clears when the run does */
  graph: { current: unknown };
}

/**
 * The Desmos graphing calculator, as on the digital SAT, in a sealed frame that loads it from Desmos when opened.
 * Offline, or on a build with no Desmos key, it is the built-in scientific calculator instead.
 */
export function GraphingCalculator({ graph, ...builtIn }: GraphingCalculatorProps) {
  const { isOpen, zIndex, onBringToFront, onClose, onPlace, other, onTop } = builtIn;
  const [ready, setReady] = useState(false);
  const [unreachable, setUnreachable] = useState(false);
  const [large, setLarge] = useState(false);
  const [typing, setTyping] = useState(false);

  // Each time the panel opens Desmos gets another chance: the student may be back online
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    setTyping(false);
    if (isOpen) setUnreachable(false);
  }

  if (!DESMOS_KEY || unreachable) {
    return (
      <Suspense fallback={null}>
        <ScientificCalculator
          {...builtIn}
          notice={
            DESMOS_KEY
              ? "The graphing calculator needs an internet connection. This one works without it."
              : undefined
          }
        />
      </Suspense>
    );
  }

  const SizeIcon = large ? Minimize2 : Maximize2;

  return (
    <FloatingPanel
      title="Graphing Calculator"
      isOpen={isOpen}
      defaultWidth={large ? 900 : 560}
      zIndex={zIndex}
      onBringToFront={onBringToFront}
      onClose={onClose}
      onPlace={onPlace}
      other={other}
      onTop={onTop}
      keep={ready}
      headerActions={
        ready &&
        (typing ? (
          <button type="button" className="min-h-11 cursor-pointer px-3 text-[14px] font-semibold" onClick={() => setTyping(false)}>
            Show graph
          </button>
        ) : (
          <button
            type="button"
            aria-label={large ? "Make the calculator smaller" : "Make the calculator larger"}
            onClick={() => setLarge((prev) => !prev)}
            className="a-resize inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
          >
            <SizeIcon size={15} strokeWidth={2} aria-hidden="true" />
          </button>
        ))
      }
    >
      <DesmosFrame
        isOpen={isOpen}
        graph={graph}
        large={large}
        ready={ready}
        typing={typing}
        onReady={setReady}
        onTyping={setTyping}
        onUnreachable={setUnreachable}
      />
    </FloatingPanel>
  );
}

/** Desmos puts the graph over the lines up to this width, and beside them from there on */
const STACKED = 450;

/** A request that hangs would leave the student with no calculator at all, so it is given up on */
const WAIT_MS = 10_000;
/** How long a frame that has loaded may take to say so. The browser's "no connection" page loads too, and never does */
const SILENT_MS = 1_000;

interface DesmosFrameProps {
  /** Once it is ready the frame stays while the panel is closed: starting Desmos again would take a second each time */
  isOpen: boolean;
  graph: { current: unknown };
  large: boolean;
  ready: boolean;
  typing: boolean;
  onReady: (ready: boolean) => void;
  onTyping: (typing: boolean) => void;
  onUnreachable: (unreachable: boolean) => void;
}

/**
 * Desmos's code comes from outside the site, so it runs in a frame the browser seals (public/calculator.js): it can't
 * reach the page, the student's sign-in or their progress. What it says is never trusted with more than is done here.
 */
function DesmosFrame({ isOpen, graph, large, ready, typing, onReady, onTyping, onUnreachable }: DesmosFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const isHere = useRef(false);
  const silent = useRef<number>(undefined);
  /** The graph Desmos has now */
  const drawn = useRef<unknown>(null);
  // "*": a sealed frame has no address of its own to name. Nothing private is sent
  const tell = (message: unknown) => frame.current?.contentWindow?.postMessage(message, "*");

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let timer = window.setTimeout(onUnreachable, WAIT_MS, true);

    const hear = ({ source, data }: MessageEvent) => {
      if (source === null || source !== element.contentWindow) return;
      switch (data?.type) {
        case "here":
          isHere.current = true;
          window.clearTimeout(timer);
          timer = window.setTimeout(onUnreachable, WAIT_MS, true);
          drawn.current = graph.current;
          return tell({ type: "start", key: DESMOS_KEY, graph: graph.current });
        case "failed":
          return onUnreachable(true);
        case "ready":
          window.clearTimeout(timer);
          return onReady(true);
        // Kept as the student works, not when the panel closes: a run that resets must not get its old graph back
        case "graph":
          graph.current = drawn.current = data.graph;
          return;
        // On a phone Desmos's keypad covers the line being typed, so the graph gives them its place until the student is done
        case "typing":
          return onTyping(Boolean(data.on && element.clientWidth <= STACKED && window.matchMedia?.("(pointer: coarse)").matches));
        // What the page does on a press or Escape on the panel, it does for one in the frame
        case "press":
          element.dispatchEvent(new Event("pointerdown", { bubbles: true }));
          return;
        case "escape":
          element.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      }
    };

    window.addEventListener("message", hear);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(silent.current);
      window.removeEventListener("message", hear);
    };
  }, [graph, onReady, onTyping, onUnreachable]);

  useEffect(() => {
    const element = frame.current;
    if (!isOpen || !ready || !element) return;
    if (drawn.current !== graph.current) {
      drawn.current = graph.current;
      tell({ type: "graph", graph: graph.current });
    }
    // Ready to type, unless there is a graph already, which typing would change, or the student has gone back to the question
    const onPanel = element.closest("section")?.contains(document.activeElement);
    if (!onPanel || graph.current || window.matchMedia?.("(pointer: coarse)").matches) return;
    element.focus({ preventScroll: true });
    tell({ type: "focus" });
  }, [isOpen, ready, graph]);

  const shown = useRef(true);
  useEffect(() => {
    if (shown.current === !typing) return;
    shown.current = !typing;
    tell({ type: "graphpaper", shown: !typing });
  }, [typing]);

  // Docked over the bottom bar, the height comes from .a-dock
  return (
    <div className="relative" style={{ height: `var(--tool-height, min(${large ? 640 : 440}px, calc(75vh - 56px)))` }}>
      <iframe
        ref={frame}
        title="Desmos graphing calculator"
        src="/calculator.html"
        sandbox="allow-scripts"
        onLoad={() => {
          silent.current = window.setTimeout(() => !isHere.current && onUnreachable(true), SILENT_MS);
        }}
        className={`block h-full w-full border-0 bg-white ${ready ? "" : "invisible"}`}
      />
      {!ready && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-5 text-[14px] text-[var(--ink-soft)]">
          <span className="text-[var(--ink)]">
            <LoadingMark size={44} />
          </span>
          Loading the calculator…
        </div>
      )}
    </div>
  );
}
