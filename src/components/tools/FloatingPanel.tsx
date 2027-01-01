import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { ChevronDown, GripHorizontal, Minus, X } from "lucide-react";

export interface FloatingPanelPosition {
  x: number;
  y: number;
}

/** The room an open panel takes: where a floating one lies across the window, or how tall a docked one is */
export type PanelPlace = { left: number; right: number; windowWidth: number } | { height: number };

/** The space the page leaves over its bottom bar for the docked panels, which stand one on the other */
export function dockHeight(places: Array<PanelPlace | null>) {
  return places.reduce((sum, place) => sum + (place && "height" in place ? place.height : 0), 0);
}

export interface FloatingPanelProps {
  title: string;
  isOpen: boolean;
  defaultWidth: number;
  /** Where it floats until the student moves it. Asked again when the window changes */
  initialPosition?: () => FloatingPanelPosition;
  zIndex?: number;
  onBringToFront?: () => void;
  onClose: () => void;
  /** Told where the panel is once it opens, stops moving or changes size; null when it is closed */
  onPlace?: (place: PanelPlace | null) => void;
  /** Where the other panel is, while both are open */
  other?: PanelPlace | null;
  /** Of two panels in one place, the one behind is only its title bar, above the one on top */
  onTop?: boolean;
  /** Keeps what is in the panel while it is closed, for content that is slow to start */
  keep?: boolean;
  /** Extra buttons for the title bar, shown before Minimize */
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const VIEWPORT_MARGIN = 8;
const MIN_HEADER_VISIBLE_HEIGHT = 56;
/** Where a floating panel starts, and where it does under the title bar of another */
export const PANEL_TOP = 76;
const UNDER_TITLE_BAR = 130;
/** Narrower than this there is no room for a question beside a panel */
export const DOCK_BELOW = 1000;
/** A phone on its side is as wide as a small tablet, but has no height to share */
const PHONE = { width: 768, height: 520 };

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function isDocked(): boolean {
  if (window.innerWidth >= DOCK_BELOW) return false;
  return window.innerWidth < PHONE.width || window.innerHeight >= PHONE.height;
}

function getClampedWidth(defaultWidth: number): number {
  return Math.min(defaultWidth, Math.max(280, window.innerWidth - 32));
}

function clampPositionToViewport(
  pos: FloatingPanelPosition,
  panelWidth: number,
): FloatingPanelPosition {
  const maxX = Math.max(
    VIEWPORT_MARGIN,
    window.innerWidth - panelWidth - VIEWPORT_MARGIN,
  );
  const maxY = Math.max(
    VIEWPORT_MARGIN,
    window.innerHeight - MIN_HEADER_VISIBLE_HEIGHT,
  );
  return {
    x: clamp(pos.x, VIEWPORT_MARGIN, maxX),
    y: clamp(pos.y, VIEWPORT_MARGIN, maxY),
  };
}

/**
 * The shell of the calculator and the reference sheet.
 * With room beside the question it floats and can be dragged. On a phone or an upright tablet
 * it docks over the bottom bar, and the page gives the question the space above it (--dock in app.css).
 * Minimizing keeps its content. Escape closes the one on top.
 * With the calculator and the sheet in one place, the one behind folds to its title bar, and a press on that swaps them.
 */
export function FloatingPanel({
  title,
  isOpen,
  defaultWidth,
  initialPosition,
  zIndex = 40,
  onBringToFront,
  onClose,
  onPlace,
  other = null,
  onTop = true,
  keep = false,
  headerActions,
  children,
}: FloatingPanelProps) {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const [minimized, setMinimized] = useState(false);
  const [dragging, setDragging] = useState(false);
  /** Where the student put it. Until then it keeps to its place at the side, whichever way a tablet is turned */
  const [moved, setMoved] = useState<FloatingPanelPosition | null>(null);
  const [dock, setDock] = useState({ height: 0, bar: 0 });

  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const docked = isDocked();
  const windowWidth = window.innerWidth;
  const effectiveWidth = getClampedWidth(defaultWidth);
  const start = initialPosition?.() ?? { x: windowWidth - effectiveWidth - 24, y: PANEL_TOP };
  const { x } = clampPositionToViewport(moved ?? start, effectiveWidth);
  // One that the student moved is left as it is
  const shared = other !== null && (docked ? "height" in other : !moved && "left" in other && other.left < x + effectiveWidth && other.right > x);
  const folded = shared && !onTop;
  const bodyHidden = minimized || folded;
  const top = shared ? (folded ? PANEL_TOP : UNDER_TITLE_BAR) : start.y;
  const position = clampPositionToViewport(moved ?? { x, y: top }, effectiveWidth);

  // A new size keeps the edge nearer the side of the window, so larger and smaller again ends where it began.
  // One that grows near the bottom moves up, to stay in view
  const sectionRef = useRef<HTMLElement>(null);
  const lastWidth = useRef(defaultWidth);
  useLayoutEffect(() => {
    const oldWidth = getClampedWidth(lastWidth.current);
    const newWidth = getClampedWidth(defaultWidth);
    lastWidth.current = defaultWidth;
    const lowest = Math.max(VIEWPORT_MARGIN, window.innerHeight - (sectionRef.current?.offsetHeight ?? 0) - VIEWPORT_MARGIN);
    setMoved((prev) => {
      if (!prev || isDocked()) return prev;
      const onTheRight = prev.x + oldWidth / 2 > window.innerWidth / 2;
      return { x: onTheRight ? prev.x + oldWidth - newWidth : prev.x, y: Math.min(prev.y, lowest) };
    });
  }, [defaultWidth, bodyHidden]);

  // Docked, it stands on the bottom bar. Its height changes as the calculator loads and when it is minimized
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!isOpen || !docked || !section) return;
    const measure = () => {
      const next = { height: section.offsetHeight, bar: document.querySelector<HTMLElement>(".a-test-foot")?.offsetHeight ?? 0 };
      setDock((prev) => (prev.height === next.height && prev.bar === next.bar ? prev : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    const bar = document.querySelector(".a-test-foot");
    if (bar) observer.observe(bar);
    return () => observer.disconnect();
  }, [isOpen, docked, bodyHidden]);

  useLayoutEffect(() => {
    if (dragging) return;
    if (!isOpen) onPlace?.(null);
    else onPlace?.(docked ? { height: dock.height } : { left: position.x, right: position.x + effectiveWidth, windowWidth });
  }, [onPlace, isOpen, docked, dock.height, dragging, position.x, effectiveWidth, windowWidth]);
  useLayoutEffect(() => () => onPlace?.(null), [onPlace]);

  // The keyboard goes into the panel with it, and back to where it was when the panel closes
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const opener = document.activeElement;
    // It can open late, after a slow load: never take the cursor from an answer being typed
    if (!isOpen || !section || opener?.matches("input, textarea")) return;
    // On a touch screen the cursor would bring up the keyboard over the panel
    const field = window.matchMedia?.("(pointer: coarse)").matches ? null : section.querySelector<HTMLElement>("[data-first-field]");
    (field ?? section).focus({ preventScroll: true });
    return () => {
      const focused = document.activeElement;
      const lost = !focused || focused === document.body || section.contains(focused);
      if (lost && opener instanceof HTMLElement && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    window.addEventListener("resize", redraw);
    return () => window.removeEventListener("resize", redraw);
  }, []);

  // Reset minimized state when closed so reopening always shows full panel
  useEffect(() => {
    if (!isOpen) {
      setMinimized(false);
      setDragging(false);
      dragOriginRef.current = null;
    }
  }, [isOpen]);

  // Escape closes the panel on top, and only if no modal dialog or list of questions is open over it
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"], .q-list')) {
        return;
      }
      const level = (panel: HTMLElement | null) => Number(panel?.style.zIndex);
      const panels = [...document.querySelectorAll<HTMLElement>("[data-floating-panel]")];
      if (panels.some((panel) => level(panel) > level(sectionRef.current))) return;
      event.preventDefault();
      onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!dragging) return;

    function handlePointerMove(event: PointerEvent) {
      const origin = dragOriginRef.current;
      if (!origin) return;
      const dx = event.clientX - origin.pointerX;
      const dy = event.clientY - origin.pointerY;
      const width = getClampedWidth(defaultWidth);
      setMoved(
        clampPositionToViewport(
          {
            x: origin.startX + dx,
            y: origin.startY + dy,
          },
          width,
        ),
      );
    }

    function stopDragging() {
      setDragging(false);
      dragOriginRef.current = null;
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, [dragging, defaultWidth]);

  // A folded panel opens on a finished press: opening on its start would move the bar from under the finger
  function handleHeaderClick(event: React.MouseEvent<HTMLDivElement>) {
    if (folded && !(event.target as HTMLElement).closest("button")) unfold();
  }

  function unfold() {
    setMinimized(false);
    onBringToFront?.();
  }

  function handleHeaderPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (docked || folded) return;
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: position.x,
      startY: position.y,
    };
    // Over the calculator's frame, or the edge of the window, the pointer would otherwise be lost
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
  }

  if (!isOpen && !keep) {
    return null;
  }

  // Docked, it goes under the bars, so the list of questions and the directions open over it
  const style: React.CSSProperties = docked
    ? { bottom: dock.bar + (folded && other && "height" in other ? other.height : 0), zIndex: zIndex - 30 }
    : { left: position.x, top: position.y, width: effectiveWidth, zIndex };

  return (
    <section
      ref={sectionRef}
      data-floating-panel={isOpen ? "" : undefined}
      hidden={!isOpen}
      tabIndex={-1}
      aria-label={title}
      onPointerDown={() => !folded && onBringToFront?.()}
      style={style}
      className={`fixed flex flex-col overflow-hidden ui-glass-floating ui-enter-modal ${docked ? "a-dock" : ""}`}
    >
      {/* Draggable header bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        onClick={handleHeaderClick}
        className={`flex select-none items-center justify-between gap-2 x-bar px-3.5 py-2.5 pointer-coarse:py-1 pointer-coarse:pr-1.5 text-[var(--ink)] ${
          // Without touch-none a finger's move is taken for a scroll, and the panel stops after a few pixels
          folded ? "cursor-pointer" : docked ? "cursor-default" : dragging ? "cursor-grabbing touch-none" : "cursor-grab touch-none"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {!docked && !folded && (
            <GripHorizontal
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="shrink-0 opacity-80"
            />
          )}
          <h2 className="truncate text-[14px] font-bold leading-tight text-[var(--ink)]">
            {title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!folded && headerActions}
          <button
            type="button"
            aria-label={bodyHidden ? `Expand ${title}` : `Minimize ${title}`}
            aria-expanded={!bodyHidden}
            onClick={() => (bodyHidden ? unfold() : setMinimized(true))}
            className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
          >
            {folded ? <ChevronDown size={16} strokeWidth={2} aria-hidden="true" /> : <Minus size={16} strokeWidth={2} aria-hidden="true" />}
          </button>

          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable body kept mounted across minimize so child state persists */}
      <div
        hidden={bodyHidden}
        className={bodyHidden ? "hidden" : "flex-1 overflow-y-auto"}
      >
        {children}
      </div>
    </section>
  );
}
