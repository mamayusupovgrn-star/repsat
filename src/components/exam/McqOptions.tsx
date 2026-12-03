import { RotateCcw, Strikethrough } from "lucide-react";
import type { McqQuestion } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";

export interface McqOptionsProps {
  questionId: string;
  choices: McqQuestion["choices"];
  selectedChoiceId: string | null;
  disabled: boolean;
  crossOutMode: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  onSelect: (choiceId: "A" | "B" | "C" | "D") => void;
  onToggleCrossOut: (choiceId: "A" | "B" | "C" | "D") => void;
}

export function McqOptions({
  questionId,
  choices,
  selectedChoiceId,
  disabled,
  crossOutMode,
  crossedOutChoices,
  onSelect,
  onToggleCrossOut,
}: McqOptionsProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Answer choices"
      className="mt-5 flex flex-col gap-3"
    >
      {choices.map((choice) => {
        const isSelected = selectedChoiceId === choice.id;
        const isCrossedOut = crossedOutChoices.includes(choice.id);

        let cardClassName: string;
        if (isCrossedOut) {
          cardClassName =
            "flex min-h-[52px] flex-1 cursor-not-allowed items-start gap-3.5 lg-option-crossed px-4 py-3 text-left disabled:opacity-60";
        } else if (isSelected) {
          cardClassName =
            "flex min-h-[52px] flex-1 cursor-pointer items-start gap-3.5 lg-option-selected px-4 py-3 text-left disabled:cursor-not-allowed disabled:opacity-60";
        } else {
          cardClassName =
            "flex min-h-[52px] flex-1 cursor-pointer items-start gap-3.5 lg-option-tile px-4 py-3 text-left disabled:cursor-not-allowed disabled:opacity-60";
        }

        let badgeClassName: string;
        if (isCrossedOut) {
          badgeClassName =
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[rgba(15,23,42,0.12)] bg-[#F8FAFC] text-[14px] font-bold text-[#475569]";
        } else if (isSelected) {
          badgeClassName =
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#1E40AF] bg-[#2563EB] text-[14px] font-bold text-white";
        } else {
          badgeClassName =
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[rgba(15,23,42,0.16)] bg-[#FFFFFF] text-[14px] font-bold text-[#0F172A]";
        }

        return (
          <div
            key={`${questionId}-${choice.id}`}
            className="flex items-stretch gap-2"
          >
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={disabled || isCrossedOut ? "true" : undefined}
              disabled={disabled}
              onClick={() => {
                if (!disabled && !isCrossedOut) {
                  onSelect(choice.id);
                }
              }}
              className={cardClassName}
            >
              <span aria-hidden="true" className={badgeClassName}>
                {choice.id}
              </span>

              <span
                className={
                  isCrossedOut
                    ? "pt-0.5 font-[var(--font-reading)] text-[1rem] font-normal leading-[1.6] text-[var(--color-text-secondary)] line-through"
                    : "pt-0.5 font-[var(--font-reading)] text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]"
                }
              >
                <MathText text={choice.text} />
              </span>

              {isCrossedOut && (
                <span className="sr-only"> (crossed out)</span>
              )}
            </button>

            {crossOutMode && !disabled && (
              <button
                type="button"
                aria-label={
                  isCrossedOut
                    ? `Restore choice ${choice.id}`
                    : `Cross out choice ${choice.id}`
                }
                aria-pressed={isCrossedOut}
                onClick={() => onToggleCrossOut(choice.id)}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center self-center rounded-[12px] lg-btn-secondary md:min-h-[36px] md:min-w-[36px]"
              >
                {isCrossedOut ? (
                  <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Strikethrough size={16} strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
