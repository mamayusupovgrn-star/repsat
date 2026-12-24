import { Lightbulb, X } from "lucide-react";
import type { RunType } from "../../data/schemas/question-schema";
import { CALCULATOR_NAME } from "../../config/desmos";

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
    "Select text in the passage to highlight it, or press the crossed-out ABC to cross out answer choices.",
  "INTRO-03":
    `Try opening the ${CALCULATOR_NAME} or Reference Sheet from the top toolbar.`,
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
      className="mt-4 flex flex-wrap items-start justify-between gap-2 rounded-2xl bg-[var(--accent-soft)] px-[14px] py-[10px] text-[14px] font-normal leading-[1.5] text-[var(--ink)] ui-enter-modal"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <Lightbulb
          size={16}
          strokeWidth={2}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
          aria-hidden="true"
        />
        <p>{hintText}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={onSkipTips}
          className="cursor-pointer rounded-2xl px-1.5 py-0.5 text-[13px] font-medium text-[var(--accent)] underline hover:text-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Skip tips
        </button>

        <button
          type="button"
          aria-label="Dismiss tip"
          disabled={disabled}
          onClick={() => onDismissHint(questionId)}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
