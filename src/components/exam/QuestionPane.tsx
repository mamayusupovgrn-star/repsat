import { Flag, Strikethrough, Undo2 } from "lucide-react";
import type { Question, RunType } from "../../data/schemas/question-schema";
import { GridInInput } from "./GridInInput";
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
  return (
    <div>
      <div key={question.id} className="lg-question-enter">
        {/* Question Header & Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(15,23,42,0.08)] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#0F172A] text-[14px] font-bold text-white shadow-sm">
            {questionNumber}
          </span>
          <span className="text-[13px] font-medium text-[#475569]">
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
                ? "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-3 py-1.5 text-[13px] font-bold text-[var(--color-warning-text)] transition-transform duration-180 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-secondary px-3 py-1.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-60"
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
                    ? "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-active px-3 py-1.5 text-[13px] font-bold disabled:cursor-not-allowed disabled:opacity-60"
                    : "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-secondary px-3 py-1.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-60"
                }
              >
                <Strikethrough size={16} strokeWidth={2} aria-hidden="true" />
                <span>Cross-Out Mode</span>
              </button>

              <button
                type="button"
                disabled={disabled || !canUndoCrossOut}
                onClick={onUndoCrossOut}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[12px] lg-btn-secondary px-2.5 py-1.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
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
        <GridInInput
          questionId={question.id}
          value={answer}
          disabled={disabled}
          onChange={onAnswerChange}
        />
      )}
      </div>
    </div>
  );
}
