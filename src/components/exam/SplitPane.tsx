import { type ReactNode, useEffect, useRef, useState } from "react";

export interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  leftLabel: string;
  rightLabel: string;
}

export function SplitPane({
  left,
  right,
  leftLabel,
  rightLabel,
}: SplitPaneProps) {
  const [leftPercent, setLeftPercent] = useState(50);
  const [mobileTab, setMobileTab] = useState<"left" | "right">("left");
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

  const handleDividerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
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

  return (
    <div className="flex w-full flex-1 flex-col overflow-x-hidden">
      {/* Mobile (<768px) sticky segmented switcher */}
      <div className="sticky top-0 z-10 flex w-full gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-2 md:hidden">
        <button
          type="button"
          aria-pressed={mobileTab === "left"}
          onClick={() => setMobileTab("left")}
          className={
            mobileTab === "left"
              ? "min-h-[44px] flex-1 cursor-pointer rounded-[6px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-3 py-2 text-[14px] font-bold text-[var(--color-brand-navy)] transition-colors"
              : "min-h-[44px] flex-1 cursor-pointer rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-2 text-[14px] font-medium text-[var(--color-text-secondary)] transition-colors"
          }
        >
          {leftLabel}
        </button>

        <button
          type="button"
          aria-pressed={mobileTab === "right"}
          onClick={() => setMobileTab("right")}
          className={
            mobileTab === "right"
              ? "min-h-[44px] flex-1 cursor-pointer rounded-[6px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-3 py-2 text-[14px] font-bold text-[var(--color-brand-navy)] transition-colors"
              : "min-h-[44px] flex-1 cursor-pointer rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-2 text-[14px] font-medium text-[var(--color-text-secondary)] transition-colors"
          }
        >
          {rightLabel}
        </button>
      </div>

      {/* Split Workspace Container */}
      <div
        ref={containerRef}
        className="flex w-full flex-1 flex-col md:min-h-[calc(100vh-124px)] md:flex-row"
      >
        {/* Left Pane */}
        <div
          style={{ ["--split-left" as string]: `${leftPercent}%` }}
          className={`${
            mobileTab === "left" ? "block" : "hidden"
          } w-full bg-[var(--color-bg-surface)] px-4 py-5 md:block md:w-[var(--split-left)] md:min-w-[320px] md:shrink-0 md:overflow-y-auto md:px-[28px] md:py-[24px]`}
        >
          {left}
        </div>

        {/* Center Draggable Divider (>=768px) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize passage and question panes"
          aria-valuemin={30}
          aria-valuemax={70}
          aria-valuenow={leftPercent}
          tabIndex={0}
          onPointerDown={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onKeyDown={handleDividerKeyDown}
          className="group hidden w-[12px] shrink-0 cursor-col-resize items-center justify-center bg-[var(--color-bg-page)] select-none md:flex"
        >
          <span
            aria-hidden="true"
            className={`h-full w-[2px] transition-colors ${
              isDragging
                ? "bg-[var(--color-brand-primary)]"
                : "bg-[var(--color-border-subtle)] group-hover:bg-[var(--color-brand-primary)] group-focus-visible:bg-[var(--color-brand-primary)]"
            }`}
          />
        </div>

        {/* Right Pane */}
        <div
          className={`${
            mobileTab === "right" ? "block" : "hidden"
          } w-full flex-1 bg-[var(--color-bg-surface)] px-4 py-5 md:block md:min-w-[320px] md:overflow-y-auto md:px-[28px] md:py-[24px]`}
        >
          {right}
        </div>
      </div>
    </div>
  );
}
