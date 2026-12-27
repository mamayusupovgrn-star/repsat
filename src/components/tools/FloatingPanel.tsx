import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { GripHorizontal, Minus, X } from "lucide-react";

export interface FloatingPanelPosition {
  x: number;
  y: number;
}

/** Where an open panel lies across the window, for the page to make room beside it */
export interface PanelPlace {
  left: number;
  right: number;
  windowWidth: number;
}

export interface FloatingPanelProps {
  title: string;
  isOpen: boolean;
  defaultWidth: number;
  initialPosition?: FloatingPanelPosition;
  zIndex?: number;
  onBringToFront?: () => void;
  onClose: () => void;
  /** Told where the panel is once it opens, stops moving or changes size; null when it is closed or a phone's sheet */
  onPlace?: (place: PanelPlace | null) => void;
  /** Extra buttons for the title bar, shown before Minimize */
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const VIEWPORT_MARGIN = 8;
const MIN_HEADER_VISIBLE_HEIGHT = 56;
const DESKTOP_BREAKPOINT = 768;

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function getIsDesktopViewport(): boolean {
  if (typeof window === "undefined") return true;
  return window.innerWidth >= DESKTOP_BREAKPOINT;
}

function getClampedWidth(defaultWidth: number): number {
  if (typeof window === "undefined") return defaultWidth;
  return Math.min(defaultWidth, Math.max(280, window.innerWidth - 32));
}

function clampPositionToViewport(
  pos: FloatingPanelPosition,
  panelWidth: number,
): FloatingPanelPosition {
  if (typeof window === "undefined") return pos;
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
 * Reusable floating tool panel shell:
 * - Desktop/tablet (>= 768px): pointer-draggable header clamped inside viewport bounds.
 * - Mobile (< 768px): docks to viewport bottom as a scrollable bottom sheet.
 * - Supports minimizing without unmounting body state and Escape closing when no modal dialog is open.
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
  headerActions,
  children,
}: FloatingPanelProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktopViewport);
  const [minimized, setMinimized] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [position, setPosition] = useState<FloatingPanelPosition>(() => {
    const width = getClampedWidth(defaultWidth);
    const fallbackX =
      typeof window !== "undefined"
        ? Math.max(VIEWPORT_MARGIN, window.innerWidth - width - 24)
        : 24;
    const raw = initialPosition ?? { x: fallbackX, y: 76 };
    return clampPositionToViewport(raw, width);
  });

  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const effectiveWidth = getClampedWidth(defaultWidth);
  const windowWidth = window.innerWidth;

  // A new size keeps the edge nearer the side of the window, so larger and smaller again ends where it began
  const lastWidth = useRef(effectiveWidth);
  useLayoutEffect(() => {
    const change = effectiveWidth - lastWidth.current;
    const oldWidth = lastWidth.current;
    lastWidth.current = effectiveWidth;
    if (change === 0) return;
    setPosition((prev) => {
      const onTheRight = prev.x + oldWidth / 2 > window.innerWidth / 2;
      return clampPositionToViewport({ ...prev, x: onTheRight ? prev.x - change : prev.x }, effectiveWidth);
    });
  }, [effectiveWidth]);

  useLayoutEffect(() => {
    if (dragging) return;
    onPlace?.(isOpen && isDesktop ? { left: position.x, right: position.x + effectiveWidth, windowWidth } : null);
  }, [onPlace, isOpen, isDesktop, dragging, position.x, effectiveWidth, windowWidth]);
  useLayoutEffect(() => () => onPlace?.(null), [onPlace]);

  // The keyboard goes into the panel with it, and back to where it was when the panel closes
  const sectionRef = useRef<HTMLElement>(null);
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

  const syncViewport = useCallback(() => {
    const nextDesktop = getIsDesktopViewport();
    setIsDesktop(nextDesktop);
    if (nextDesktop) {
      const nextWidth = getClampedWidth(defaultWidth);
      setPosition((prev) => clampPositionToViewport(prev, nextWidth));
    }
  }, [defaultWidth]);

  useEffect(() => {
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, [syncViewport]);

  // Reset minimized state when closed so reopening always shows full panel
  useEffect(() => {
    if (!isOpen) {
      setMinimized(false);
      setDragging(false);
      dragOriginRef.current = null;
    } else {
      syncViewport();
    }
  }, [isOpen, syncViewport]);

  // Escape closes the panel on top, and only if no modal dialog is open
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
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
      setPosition(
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

  function handleHeaderPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    onBringToFront?.();
    if (!isDesktop) return;
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: position.x,
      startY: position.y,
    };
    setDragging(true);
  }

  if (!isOpen) {
    return null;
  }

  const desktopStyle: React.CSSProperties = isDesktop
    ? {
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${effectiveWidth}px`,
        zIndex,
      }
    : {
        zIndex,
      };

  return (
    <section
      ref={sectionRef}
      data-floating-panel
      tabIndex={-1}
      aria-label={title}
      onPointerDown={() => onBringToFront?.()}
      style={desktopStyle}
      className="fixed bottom-0 left-0 right-0 flex max-h-[75vh] flex-col overflow-hidden ui-glass-floating ui-enter-modal md:right-auto md:bottom-auto md:max-h-none"
    >
      {/* Draggable header bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        className={`flex select-none items-center justify-between gap-2 x-bar px-3.5 py-2.5 pointer-coarse:py-1 pointer-coarse:pr-1.5 text-[var(--ink)] ${
          isDesktop
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-default"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {isDesktop && (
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
          {headerActions}
          <button
            type="button"
            aria-label={minimized ? `Expand ${title}` : `Minimize ${title}`}
            aria-expanded={!minimized}
            onClick={() => setMinimized((prev) => !prev)}
            className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
          >
            <Minus size={16} strokeWidth={2} aria-hidden="true" />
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
        hidden={minimized}
        className={minimized ? "hidden" : "flex-1 overflow-y-auto"}
      >
        {children}
      </div>
    </section>
  );
}
