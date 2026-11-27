import { useId } from "react";
import type { Question } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";
import { McqOptions } from "./McqOptions";

export interface QuestionPaneProps {
  question: Question;
  questionNumber: number;
  answer: string | null;
  disabled: boolean;
  onAnswerChange: (value: string | null) => void;
}

export function QuestionPane({
  question,
  questionNumber,
  answer,
  disabled,
  onAnswerChange,
}: QuestionPaneProps) {
  const gridInInputId = useId();

  return (
    <div>
      {/* Question Header Strip */}
      <div className="flex items-center gap-2.5 border-b border-[var(--color-border-subtle)] pb-3">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-brand-navy)] text-[14px] font-bold text-white">
          {questionNumber}
        </span>
        <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
          {question.domain}
        </span>
      </div>

      {/* Prompt */}
      <div className="mt-4 font-[var(--font-reading)] text-[1rem] font-normal leading-[1.65] text-[var(--color-text-primary)]">
        <MathText text={question.prompt} />
      </div>

      {/* Answer Input */}
      {question.type === "mcq" ? (
        <McqOptions
          questionId={question.id}
          choices={question.choices}
          selectedChoiceId={answer}
          disabled={disabled}
          onSelect={(choiceId) => onAnswerChange(choiceId)}
        />
      ) : (
        <div className="mt-5 rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] p-4">
          <label
            htmlFor={gridInInputId}
            className="block text-[15px] font-bold text-[var(--color-brand-navy)]"
          >
            Student-Produced Response
          </label>

          <input
            id={gridInInputId}
            type="text"
            value={answer ?? ""}
            disabled={disabled}
            placeholder="Enter your answer"
            onChange={(e) => {
              const val = e.target.value;
              onAnswerChange(val === "" ? null : val);
            }}
            className="mt-2.5 min-h-[44px] w-full max-w-[260px] rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-[16px] font-medium text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
          />

          <p className="mt-2.5 text-[13px] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
            Full grid-in directions, live Answer Preview, and exact rational
            validation will be wired in Stage 6.
          </p>
        </div>
      )}
    </div>
  );
}
