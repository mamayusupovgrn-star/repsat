import type { McqQuestion } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";

export interface McqOptionsProps {
  questionId: string;
  choices: McqQuestion["choices"];
  selectedChoiceId: string | null;
  disabled: boolean;
  onSelect: (choiceId: "A" | "B" | "C" | "D") => void;
}

export function McqOptions({
  questionId,
  choices,
  selectedChoiceId,
  disabled,
  onSelect,
}: McqOptionsProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Answer choices"
      className="mt-5 flex flex-col gap-3"
    >
      {choices.map((choice) => {
        const isSelected = selectedChoiceId === choice.id;

        return (
          <button
            key={`${questionId}-${choice.id}`}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onSelect(choice.id)}
            className={
              isSelected
                ? "flex min-h-[52px] w-full cursor-pointer items-start gap-3.5 rounded-[8px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-[15px] py-[11px] text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                : "flex min-h-[52px] w-full cursor-pointer items-start gap-3.5 rounded-[8px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-3 text-left transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-bg-page)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-[var(--color-border-control)] disabled:hover:bg-[var(--color-bg-surface)]"
            }
          >
            <span
              aria-hidden="true"
              className={
                isSelected
                  ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-[14px] font-bold text-white"
                  : "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[14px] font-bold text-[var(--color-brand-navy)]"
              }
            >
              {choice.id}
            </span>

            <span className="pt-0.5 font-[var(--font-reading)] text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              <MathText text={choice.text} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
