import { useEffect, useId, useRef } from "react";
import { Check, Circle, Flag, MapPin, X } from "lucide-react";

export interface QuestionNavigatorItem {
  id: string;
  number: number;
  answered: boolean;
  flagged: boolean;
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

  return (
    <div
      id={id}
      ref={popoverRef}
      role="dialog"
      aria-labelledby={headingId}
      style={{
        width: 360,
        maxWidth: "calc(100vw - 24px)",
        boxShadow: "0 10px 30px rgba(27, 34, 100, 0.16)",
      }}
      className="fixed bottom-[72px] left-1/2 z-40 -translate-x-1/2 rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id={headingId}
          className="text-[16px] font-bold text-[var(--color-brand-navy)]"
        >
          Question Navigator
        </h2>

        <button
          type="button"
          aria-label="Close question navigator"
          onClick={() => {
            onClose();
            triggerRef.current?.focus();
          }}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand-navy)]"
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Legend (non-color redundancy) */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-[var(--color-border-subtle)] pb-3 text-[12px] font-medium text-[var(--color-text-secondary)]">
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
          <Check
            size={14}
            strokeWidth={2}
            className="text-[var(--color-brand-primary)]"
            aria-hidden="true"
          />
          <span>Answered</span>
        </span>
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
      <div className="mt-4 grid max-h-[240px] grid-cols-5 justify-items-center gap-2.5 overflow-y-auto p-1.5">
        {items.map((item, idx) => {
          const isCurrent = idx === currentIndex;
          const tileLabel = `Question ${item.number}, ${
            item.answered ? "Answered" : "Unanswered"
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
              }}
              style={
                isCurrent
                  ? {
                      boxShadow: "0 0 0 2px #FFFFFF, 0 0 0 4px #1B2264",
                    }
                  : undefined
              }
              className={`relative flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-[6px] text-[14px] font-bold transition-colors ${
                item.answered
                  ? "border border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary-hover)]"
                  : "border border-dashed border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-brand-soft)]"
              }`}
            >
              <span>{item.number}</span>

              {item.answered && (
                <Check
                  size={10}
                  strokeWidth={2.5}
                  className="absolute bottom-0.5 right-0.5"
                  aria-hidden="true"
                />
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

      <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-3">
        <button
          type="button"
          onClick={() => {
            onGoToCheckYourWork();
            onClose();
          }}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
        >
          Go to Check Your Work
        </button>
      </div>
    </div>
  );
}
