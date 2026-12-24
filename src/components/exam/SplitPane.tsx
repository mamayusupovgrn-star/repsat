import { type ReactNode, useState } from "react";
import { useDivider } from "./useDivider";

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
  const { containerRef, leftPercent, isDragging, dividerProps } = useDivider();
  const [mobileTab, setMobileTab] = useState<"left" | "right">("left");

  return (
    <div className="flex w-full flex-1 flex-col overflow-x-hidden">
      {/* Mobile (<768px) sticky segmented switcher */}
      <div className="sticky top-0 z-10 flex w-full gap-2 ui-glass-chrome px-4 py-2 md:hidden">
        <button
          type="button"
          aria-pressed={mobileTab === "left"}
          onClick={() => setMobileTab("left")}
          className={
            mobileTab === "left"
              ? "min-h-[44px] flex-1 cursor-pointer ui-btn-primary px-3 py-2 text-[14px] font-bold"
              : "min-h-[44px] flex-1 cursor-pointer ui-btn-secondary px-3 py-2 text-[14px] font-medium"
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
              ? "min-h-[44px] flex-1 cursor-pointer ui-btn-primary px-3 py-2 text-[14px] font-bold"
              : "min-h-[44px] flex-1 cursor-pointer ui-btn-secondary px-3 py-2 text-[14px] font-medium"
          }
        >
          {rightLabel}
        </button>
      </div>

      {/* Split Workspace Container */}
      <div
        ref={containerRef}
        className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-3 py-4 md:min-h-[calc(100vh-126px)] md:flex-row md:px-5 md:py-5"
      >
        {/* Left Pane — High-Contrast Frosted Paper (::before blur keeps fixed popovers viewport-anchored) */}
        <div
          style={{ ["--split-left" as string]: `${leftPercent}%` }}
          className={`${
            mobileTab === "left" ? "block" : "hidden"
          } ui-paper-pane w-full px-4 py-5 md:block md:w-[var(--split-left)] md:min-w-[320px] md:shrink-0 md:overflow-y-auto md:px-[28px] md:py-[24px]`}
        >
          {left}
        </div>

        {/* Center Draggable Divider (>=768px) */}
        <div
          {...dividerProps}
          className="group hidden w-[12px] shrink-0 cursor-col-resize items-center justify-center bg-transparent select-none md:flex"
        >
          <span
            aria-hidden="true"
            className={`h-16 w-[4px] rounded-full transition-colors duration-180 ${
              isDragging
                ? "bg-[var(--accent)]"
                : "bg-[rgba(15,23,42,0.18)] group-hover:bg-[var(--accent)] group-focus-visible:bg-[var(--accent)]"
            }`}
          />
        </div>

        {/* Right Pane — High-Contrast Frosted Paper */}
        <div
          className={`${
            mobileTab === "right" ? "block" : "hidden"
          } ui-paper-pane w-full flex-1 px-4 py-5 md:block md:min-w-[320px] md:overflow-y-auto md:px-[28px] md:py-[24px]`}
        >
          {right}
        </div>
      </div>
    </div>
  );
}
