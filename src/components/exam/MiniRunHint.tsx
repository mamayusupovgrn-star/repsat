import { Lightbulb, X } from "lucide-react";
import type { RunType } from "../../data/schemas/question-schema";

export interface MiniRunHintProps {
  runType: RunType;
  questionId: string;
  dismissedHints: string[];
  tipsSkipped: boolean;
  disabled?: boolean;
  onDismissHint: (questionId: string) => void;
  onSkipTips: () => void;
}

const INTRO_HINTS: Record<string, string> = {
  "INTRO-01":
    "You can flag any question with Mark for Review and jump back to it from the bottom menu.",
  "INTRO-02":
    "Select text in the passage to highlight it, or turn on Cross-Out Mode to eliminate answer choices.",
  "INTRO-03":
    "Try opening the Scientific Calculator or Reference Sheet from the top toolbar.",
  "INTRO-04":
    "Type fractions like 3/4 or decimals like .75 — check the live Answer Preview below.",
};

export function MiniRunHint({
  runType,
  questionId,
  dismissedHints,
  tipsSkipped,
  disabled = false,
  onDismissHint,
  onSkipTips,
}: MiniRunHintProps) {
  if (runType !== "intro" || tipsSkipped || dismissedHints.includes(questionId)) {
    return null;
  }

  const hintText = INTRO_HINTS[questionId];
  if (!hintText) {
    return null;
  }

  return (
    <aside
      aria-label="Guided tip"
      className="mb-4 flex flex-wrap items-start justify-between gap-2 rounded-[6px] border border-[var(--color-border-subtle)] border-l-4 border-l-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-[14px] py-[10px] text-[14px] font-normal leading-[1.5] text-[var(--color-brand-navy)]"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <Lightbulb
          size={16}
          strokeWidth={2}
          className="mt-0.5 shrink-0 text-[var(--color-brand-primary)]"
          aria-hidden="true"
        />
        <p>{hintText}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={onSkipTips}
          className="cursor-pointer rounded px-1.5 py-0.5 text-[13px] font-medium text-[var(--color-brand-primary)] underline hover:text-[var(--color-brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Skip tips
        </button>

        <button
          type="button"
          aria-label="Dismiss tip"
          disabled={disabled}
          onClick={() => onDismissHint(questionId)}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-brand-navy)] transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
