import { useEffect, useId, useRef } from "react";
import { Check, Circle, Flag, MapPin, X } from "lucide-react";

export interface QuestionNavigatorItem {
  id: string;
  number: number;
  answered: boolean;
  flagged: boolean;
  /** Practice only: how a checked answer turned out */
  result?: "correct" | "incorrect";
}

export interface QuestionNavigatorProps {
  id: string;
  isOpen: boolean;
  currentIndex: number;
  items: QuestionNavigatorItem[];
  onSelectQuestion: (index: number) => void;
  onGoToCheckYourWork: () => void;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  title?: string;
  doneLabel?: string;
  /** Practice: the legend explains right and wrong answers too */
  graded?: boolean;
}

export function QuestionNavigator({
  id,
  isOpen,
  currentIndex,
  items,
  onSelectQuestion,
  onGoToCheckYourWork,
  onClose,
  triggerRef,
  title = "Question Navigator",
  doneLabel = "Go to Check Your Work",
  graded = false,
}: QuestionNavigatorProps) {
  const headingId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const currentTileRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    currentTileRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      e.preventDefault();
      onCloseRef.current();
      triggerRef.current?.focus();
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        !(triggerRef.current && triggerRef.current.contains(target))
      ) {
        onCloseRef.current();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, triggerRef]);

  if (!isOpen) {
    return null;
  }

  // A long practice set gets more columns, so most of it shows at once
  const long = items.length > 30;

  return (
    <div
      id={id}
      ref={popoverRef}
      role="dialog"
      aria-labelledby={headingId}
      style={{
        width: long ? 448 : 360,
        maxWidth: "calc(100vw - 24px)",
      }}
      className="fixed bottom-[72px] left-1/2 max-h-[calc(100svh-84px)] overflow-y-auto z-40 -translate-x-1/2 ui-glass-floating ui-enter-popover p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id={headingId}
          className="text-[16px] font-bold text-[var(--ink)]"
        >
          {title}
        </h2>

        <button
          type="button"
          aria-label="Close question navigator"
          onClick={() => {
            onClose();
            triggerRef.current?.focus();
          }}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]"
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Legend (non-color redundancy) */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-[var(--line)] pb-3 text-[12px] font-medium text-[var(--ink-soft)]">
        <span className="inline-flex items-center gap-1">
          <MapPin
            size={14}
            strokeWidth={2}
            className="text-[var(--color-brand-navy)]"
            aria-hidden="true"
          />
          <span>Current</span>
        </span>
        <span className="inline-flex items-center gap-1">
          {graded ? (
            <span className="h-3 w-3 rounded-[4px] bg-[var(--brand)]" aria-hidden="true" />
          ) : (
            <Check
              size={14}
              strokeWidth={2}
              className="text-[var(--color-brand-primary)]"
              aria-hidden="true"
            />
          )}
          <span>Answered</span>
        </span>
        {graded && (
          <span className="inline-flex items-center gap-1">
            <Check size={14} strokeWidth={2} className="text-[var(--color-success-text)]" aria-hidden="true" />
            <span>Correct</span>
          </span>
        )}
        {graded && (
          <span className="inline-flex items-center gap-1">
            <X size={14} strokeWidth={2} className="text-[var(--color-error-text)]" aria-hidden="true" />
            <span>Incorrect</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Circle
            size={14}
            strokeWidth={2}
            className="text-[var(--color-border-control)]"
            aria-hidden="true"
          />
          <span>Unanswered</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Flag
            size={14}
            strokeWidth={2}
            className="text-[var(--color-warning-text)]"
            aria-hidden="true"
          />
          <span>Marked for Review</span>
        </span>
      </div>

      {/* Numbered Grid */}
      <div className={`mt-4 grid justify-items-center gap-2.5 overflow-y-auto p-1.5 ${long ? "max-h-[min(340px,42svh)] grid-cols-5 min-[480px]:grid-cols-7" : "max-h-[240px] grid-cols-5"}`}>
        {items.map((item, idx) => {
          const isCurrent = idx === currentIndex;
          const tileLabel = `Question ${item.number}, ${
            item.result ? { correct: "Correct", incorrect: "Incorrect" }[item.result] : item.answered ? "Answered" : "Unanswered"
          }${isCurrent ? ", Current" : ""}${
            item.flagged ? ", Marked for review" : ""
          }`;

          return (
            <button
              key={item.id}
              ref={isCurrent ? currentTileRef : undefined}
              type="button"
              aria-label={tileLabel}
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => {
                onSelectQuestion(idx);
                onClose();
                // The question already shown: no new screen takes the focus
                if (isCurrent) triggerRef.current?.focus();
              }}
              style={
                isCurrent
                  ? {
                      boxShadow: "0 0 0 2px var(--surface), 0 0 0 4px var(--accent)",
                    }
                  : undefined
              }
              data-result={item.result}
              className={`relative flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-2xl text-[14px] font-bold ${
                item.answered
                  ? "ui-btn-primary"
                  : "ui-btn-secondary border-dashed"
              }`}
            >
              <span>{item.number}</span>

              {item.result === "incorrect" ? (
                <X size={10} strokeWidth={2.5} className="absolute bottom-0.5 right-0.5" aria-hidden="true" />
              ) : (
                (graded ? item.result : item.answered) && (
                  <Check
                    size={10}
                    strokeWidth={2.5}
                    className="absolute bottom-0.5 right-0.5"
                    aria-hidden="true"
                  />
                )
              )}

              {item.flagged && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]"
                >
                  <Flag size={10} strokeWidth={2.5} className="fill-current" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-[var(--line)] pt-3">
        <button
          type="button"
          onClick={() => {
            onGoToCheckYourWork();
            onClose();
          }}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center ui-btn-primary px-4 py-2 text-[14px] font-medium"
        >
          {doneLabel}
        </button>
      </div>
    </div>
  );
}
