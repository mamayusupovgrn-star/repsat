import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

/** The bar between a passage and its question: drag it, or move it with the arrow keys, between 30% and 70% */
export function useDivider() {
  const [leftPercent, setLeftPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;

      const rawPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const minByWidth = (320 / rect.width) * 100;
      const maxByWidth = 100 - ((320 + 12) / rect.width) * 100;
      const minAllowed = Math.max(30, minByWidth);
      const maxAllowed = Math.min(70, maxByWidth);

      if (minAllowed >= maxAllowed) {
        setLeftPercent(50);
      } else {
        const clamped = Math.round(
          Math.min(maxAllowed, Math.max(minAllowed, rawPercent)),
        );
        setLeftPercent(clamped);
      }
    };

    const stopDragging = () => {
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, [isDragging]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setLeftPercent((prev) => Math.max(30, prev - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setLeftPercent((prev) => Math.min(70, prev + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setLeftPercent(30);
    } else if (e.key === "End") {
      e.preventDefault();
      setLeftPercent(70);
    }
  };

  const dividerProps = {
    role: "separator",
    "aria-orientation": "vertical",
    "aria-label": "Resize passage and question panes",
    "aria-valuemin": 30,
    "aria-valuemax": 70,
    "aria-valuenow": leftPercent,
    tabIndex: 0,
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      // The calculator can lie over the page, and its frame would keep the pointer to itself
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setIsDragging(true);
    },
    onKeyDown,
  } as const;

  return { containerRef, leftPercent, isDragging, dividerProps };
}
