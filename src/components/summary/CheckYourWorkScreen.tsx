import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Flag,
  Send,
} from "lucide-react";
import type { Question, RunType } from "../../data/schemas/question-schema";

export interface CheckYourWorkScreenProps {
  moduleTitle: string;
  runType: RunType;
  questions: Question[];
  attempts: Record<string, { answer: string | null; flagged: boolean }>;
  disabled: boolean;
  onSelectQuestion: (index: number) => void;
  onBackToQuestions: () => void;
  onRequestSubmit: () => void;
}

export function CheckYourWorkScreen({
  moduleTitle,
  runType,
  questions,
  attempts,
  disabled,
  onSelectQuestion,
  onBackToQuestions,
  onRequestSubmit,
}: CheckYourWorkScreenProps) {
  let answeredCount = 0;
  let unansweredCount = 0;
  let flaggedCount = 0;

  const items = questions.map((question, index) => {
    const attempt = attempts[question.id];
    const answer = attempt?.answer ?? null;
    const isAnswered = answer !== null && answer.trim() !== "";
    const isFlagged = attempt?.flagged ?? false;

    if (isAnswered) {
      answeredCount += 1;
    } else {
      unansweredCount += 1;
    }

    if (isFlagged) {
      flaggedCount += 1;
    }

    return {
      id: question.id,
      number: index + 1,
      index,
      isAnswered,
      isFlagged,
    };
  });

  const submitLabel = runType === "intro" ? "Finish Intro Run" : "Submit Module";

  return (
    <section
      aria-labelledby="check-your-work-heading"
      className="mx-auto my-6 w-[calc(100%-32px)] max-w-[820px] rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:w-full md:p-7"
    >
      <p className="mb-1 text-[13px] font-medium text-[var(--color-text-secondary)]">
        {moduleTitle}
      </p>

      <h2
        id="check-your-work-heading"
        className="text-[24px] font-bold leading-tight text-[var(--color-brand-navy)]"
      >
        Check Your Work
      </h2>

      <p className="mt-1.5 text-[15px] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
        Review your progress before submitting. Click any question number to
        return and edit your answer.
      </p>

      {/* Status Summary Strip */}
      <div className="mt-4 mb-5 flex flex-wrap gap-3">
        <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-success-text)] bg-[var(--color-success-bg)] px-3 py-1.5 text-[14px] font-medium text-[var(--color-success-text)]">
          <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
          <span>Answered: {answeredCount}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-page)] px-3 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)]">
          <Circle size={16} strokeWidth={2} aria-hidden="true" />
          <span>Unanswered: {unansweredCount}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-3 py-1.5 text-[14px] font-medium text-[var(--color-warning-text)]">
          <Flag size={16} strokeWidth={2} aria-hidden="true" />
          <span>Marked for Review: {flaggedCount}</span>
        </div>
      </div>

      {/* Question Grid Tiles (1..N) */}
      <div
        className="mb-6 grid gap-3"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))",
        }}
      >
        {items.map((item) => {
          const tileLabel = `Question ${item.number}, ${
            item.isAnswered ? "Answered" : "Unanswered"
          }${item.isFlagged ? ", Marked for review" : ""}`;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              aria-label={tileLabel}
              onClick={() => onSelectQuestion(item.index)}
              className={`relative flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[8px] text-[16px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                item.isAnswered
                  ? "border border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary-hover)]"
                  : "border border-dashed border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-brand-soft)]"
              }`}
            >
              <span>{item.number}</span>

              {item.isAnswered ? (
                <>
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only">Answered</span>
                </>
              ) : (
                <>
                  <Circle size={14} strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only">Unanswered</span>
                </>
              )}

              {item.isFlagged && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]"
                >
                  <Flag size={12} strokeWidth={2} className="fill-current" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-5">
        <button
          type="button"
          disabled={disabled}
          onClick={onBackToQuestions}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
          <span>Back to Questions</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={onRequestSubmit}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{submitLabel}</span>
          <Send size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
