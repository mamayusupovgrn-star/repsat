import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { DESMOS_KEY } from "../../config/desmos";
import { LoadingMark } from "../app/LoadingMark";
import { FloatingPanel } from "./FloatingPanel";
import { loadDesmos, type DesmosApi, type DesmosCalculator } from "./load-desmos";
import type { ScientificCalculatorProps } from "./ScientificCalculator";

// The built-in calculator brings the math library with it, so it loads only when Desmos can't be used
const ScientificCalculator = lazy(() =>
  import("./ScientificCalculator").then((m) => ({ default: m.ScientificCalculator })),
);

// Pictures, folders, notes and links have no use in a test and can show content from outside the site
const DESMOS_OPTIONS = {
  border: false,
  images: false,
  folders: false,
  notes: false,
  links: false,
  pasteGraphLink: false,
};

export interface GraphingCalculatorProps extends ScientificCalculatorProps {
  /** The student's graph. Kept by the run, so it outlives the panel and clears when the run does */
  graph: { current: unknown };
}

/**
 * The Desmos graphing calculator, as on the digital SAT, loaded from Desmos when first opened.
 * Offline, or on a build with no Desmos key, it is the built-in scientific calculator instead.
 */
export function GraphingCalculator({ graph, ...builtIn }: GraphingCalculatorProps) {
  const { isOpen, zIndex, onBringToFront, onClose, onPlace, other, onTop } = builtIn;
  const [api, setApi] = useState<DesmosApi | null>(null);
  const [unreachable, setUnreachable] = useState(false);
  const [large, setLarge] = useState(false);
  const [typing, setTyping] = useState(false);

  // Each time the panel opens Desmos gets another chance: the student may be back online
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setUnreachable(false);
  }

  useEffect(() => {
    if (!isOpen || !DESMOS_KEY || api || unreachable) return;
    let current = true;
    loadDesmos(DESMOS_KEY).then(
      (loaded) => current && setApi(loaded),
      () => current && setUnreachable(true),
    );
    return () => {
      current = false;
    };
  }, [isOpen, api, unreachable]);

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
      headerActions={
        api &&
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
      {api ? (
        <DesmosSurface api={api} graph={graph} large={large} typing={typing} onTyping={setTyping} />
      ) : (
        <div role="status" className="flex h-[240px] flex-col items-center justify-center gap-5 text-[14px] text-[var(--ink-soft)]">
          <span className="text-[var(--ink)]">
            <LoadingMark size={44} />
          </span>
          Loading the calculator…
        </div>
      )}
    </FloatingPanel>
  );
}

/** Desmos puts the graph over the lines up to this width, and beside them from there on */
const STACKED = 450;

interface DesmosSurfaceProps {
  api: DesmosApi;
  graph: { current: unknown };
  large: boolean;
  typing: boolean;
  onTyping: (typing: boolean) => void;
}

function DesmosSurface({ api, graph, large, typing, onTyping }: DesmosSurfaceProps) {
  const surface = useRef<HTMLDivElement>(null);
  const desmos = useRef<DesmosCalculator | null>(null);

  useEffect(() => {
    if (!surface.current) return;
    const calculator = api.GraphingCalculator(surface.current, DESMOS_OPTIONS);
    if (graph.current) calculator.setState(graph.current);
    // Saved as the student works, not when the panel closes: a run that resets must not get its old graph back
    calculator.observeEvent("change", () => {
      graph.current = calculator.getState();
    });
    // On a phone Desmos's keypad covers the line being typed, so the graph gives them its place until the student is done
    calculator.observe("isAnyExpressionSelected", () => {
      const phone = (surface.current?.clientWidth ?? 0) <= STACKED && window.matchMedia?.("(pointer: coarse)").matches;
      onTyping(Boolean(phone && calculator.isAnyExpressionSelected));
    });
    desmos.current = calculator;
    // Ready to type, unless there is a graph already, which typing would change, or the student has gone back to the question
    const onPanel = surface.current.closest("section")?.contains(document.activeElement);
    if (onPanel && !graph.current && !window.matchMedia?.("(pointer: coarse)").matches) calculator.focusFirstExpression();
    return () => {
      desmos.current = null;
      calculator.destroy();
      onTyping(false);
    };
  }, [api, graph, onTyping]);

  const shown = useRef(true);
  useEffect(() => {
    if (shown.current === !typing) return;
    shown.current = !typing;
    // Without its graph Desmos can't have the zoom buttons either
    desmos.current?.updateSettings({ graphpaper: !typing, zoomButtons: !typing });
  }, [typing]);

  // Docked over the bottom bar, the height comes from .a-dock
  return (
    <div
      ref={surface}
      className="bg-white"
      style={{ height: `var(--tool-height, min(${large ? 640 : 440}px, calc(75vh - 56px)))` }}
    />
  );
}
