import { useId } from "react";
import { Flag, Strikethrough, Undo2 } from "lucide-react";
import type { Question, RunType } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";
import { McqOptions } from "./McqOptions";
import { MiniRunHint } from "./MiniRunHint";

export interface QuestionPaneProps {
  runType: RunType;
  question: Question;
  questionNumber: number;
  answer: string | null;
  disabled: boolean;
  flagged: boolean;
  crossOutMode: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  canUndoCrossOut: boolean;
  dismissedHints: string[];
  tipsSkipped: boolean;
  onAnswerChange: (value: string | null) => void;
  onToggleFlag: () => void;
  onToggleCrossOutMode: () => void;
  onToggleCrossOutChoice: (choiceId: "A" | "B" | "C" | "D") => void;
  onUndoCrossOut: () => void;
  onDismissHint: (questionId: string) => void;
  onSkipTips: () => void;
}

export function QuestionPane({
  runType,
  question,
  questionNumber,
  answer,
  disabled,
  flagged,
  crossOutMode,
  crossedOutChoices,
  canUndoCrossOut,
  dismissedHints,
  tipsSkipped,
  onAnswerChange,
  onToggleFlag,
  onToggleCrossOutMode,
  onToggleCrossOutChoice,
  onUndoCrossOut,
  onDismissHint,
  onSkipTips,
}: QuestionPaneProps) {
  const gridInInputId = useId();

  return (
    <div>
      {/* Question Header & Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-brand-navy)] text-[14px] font-bold text-white">
            {questionNumber}
          </span>
          <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
            {question.domain}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={flagged}
            disabled={disabled}
            onClick={onToggleFlag}
            className={
              flagged
                ? "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-3 py-1.5 text-[13px] font-bold text-[var(--color-warning-text)] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            <Flag
              size={16}
              strokeWidth={2}
              className={flagged ? "fill-current" : ""}
              aria-hidden="true"
            />
            <span>{flagged ? "Marked for Review" : "Mark for Review"}</span>
          </button>

          {question.type === "mcq" && (
            <>
              <button
                type="button"
                aria-pressed={crossOutMode}
                disabled={disabled}
                onClick={onToggleCrossOutMode}
                className={
                  crossOutMode
                    ? "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-[11px] py-[5px] text-[13px] font-bold text-[var(--color-brand-navy)] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    : "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-60"
                }
              >
                <Strikethrough size={16} strokeWidth={2} aria-hidden="true" />
                <span>Cross-Out Mode</span>
              </button>

              <button
                type="button"
                disabled={disabled || !canUndoCrossOut}
                onClick={onUndoCrossOut}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:border-[var(--color-border-subtle)] disabled:text-[var(--color-text-secondary)] disabled:opacity-60 disabled:hover:bg-[var(--color-bg-surface)]"
              >
                <Undo2 size={16} strokeWidth={2} aria-hidden="true" />
                <span>Undo</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Intro Mini-Run Contextual Hint */}
      <MiniRunHint
        runType={runType}
        questionId={question.id}
        dismissedHints={dismissedHints}
        tipsSkipped={tipsSkipped}
        disabled={disabled}
        onDismissHint={onDismissHint}
        onSkipTips={onSkipTips}
      />

      {/* Prompt */}
      <div className="font-[var(--font-reading)] text-[1rem] font-normal leading-[1.65] text-[var(--color-text-primary)]">
        <MathText text={question.prompt} />
      </div>

      {/* Answer Input */}
      {question.type === "mcq" ? (
        <McqOptions
          questionId={question.id}
          choices={question.choices}
          selectedChoiceId={answer}
          disabled={disabled}
          crossOutMode={crossOutMode}
          crossedOutChoices={crossedOutChoices}
          onSelect={(choiceId) => onAnswerChange(choiceId)}
          onToggleCrossOut={onToggleCrossOutChoice}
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
