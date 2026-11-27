import { useEffect, useId, useRef } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  MinusCircle,
  X,
  XCircle,
} from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import type { GradedQuestionResult } from "../../engine/scoring-engine";
import { MathText } from "../exam/MathText";
import { PassagePane } from "../exam/PassagePane";

export interface QuestionReviewModalProps {
  isOpen: boolean;
  questions: Question[];
  questionResults: GradedQuestionResult[];
  activeIndex: number;
  unscoredMode?: boolean;
  returnFocusTo?: HTMLElement | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function OutcomeBadge({ outcome }: { outcome: GradedQuestionResult["outcome"] }) {
  if (outcome === "correct") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-success-text)] bg-[var(--color-success-bg)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-success-text)]">
        <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
        <span>Correct</span>
      </span>
    );
  }
  if (outcome === "incorrect") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-error-text)]">
        <XCircle size={14} strokeWidth={2} aria-hidden="true" />
        <span>Incorrect</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-control)] bg-[var(--color-bg-page)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-text-secondary)]">
      <MinusCircle size={14} strokeWidth={2} aria-hidden="true" />
      <span>Unanswered</span>
    </span>
  );
}

export function QuestionReviewModal({
  isOpen,
  questions,
  questionResults,
  activeIndex,
  unscoredMode = false,
  returnFocusTo,
  onSelectIndex,
  onClose,
}: QuestionReviewModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocusTo);

  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocusTo;

  const question = questions[activeIndex];
  const result = questionResults[activeIndex];
  const shouldRender = isOpen && Boolean(question) && Boolean(result);

  useEffect(() => {
    if (!shouldRender) return;

    previousFocusRef.current =
      returnFocusRef.current ?? (document.activeElement as HTMLElement | null);

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      const target =
        returnFocusRef.current && returnFocusRef.current.isConnected
          ? returnFocusRef.current
          : previousFocusRef.current;
      if (target && target.isConnected) {
        target.focus();
      }
    };
  }, [shouldRender]);

  // Reset scroll offset when paging between questions inside the modal
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [activeIndex, shouldRender]);

  if (!shouldRender || !question || !result) {
    return null;
  }

  const hasPassageOrAssets = Boolean(
    question.passage || (question.assets && question.assets.length > 0),
  );
  const difficultyLabel =
    question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(27,34,100,0.5)] p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[90vh] w-[calc(100%-32px)] max-w-[820px] flex-col overflow-hidden rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] shadow-lg focus:outline-none"
      >
        {/* Sticky Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={titleId}
                className="text-[18px] font-bold leading-snug text-[var(--color-brand-navy)]"
              >
                Question {activeIndex + 1} of {questions.length}
              </h2>

              {!unscoredMode && <OutcomeBadge outcome={result.outcome} />}

              {result.flagged && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--color-warning-text)]">
                  <Flag size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Marked for Review</span>
                </span>
              )}
            </div>

            <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              {question.domain} · {difficultyLabel}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close question review"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={bodyRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {hasPassageOrAssets && (
            <div className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] p-4">
              <PassagePane
                questionId={question.id}
                passage={question.passage}
                assets={question.assets}
                enableHighlights={false}
              />
            </div>
          )}

          {/* Prompt */}
          <div className="font-[var(--font-reading)] text-[1rem] font-normal leading-[1.65] text-[var(--color-text-primary)]">
            <MathText text={question.prompt} />
          </div>

          {/* MCQ Review Rows vs Grid-In Comparison */}
          {question.type === "mcq" ? (
            <div className="space-y-2.5">
              {result.submittedAnswer === null && (
                <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                  Your answer: No answer submitted
                </p>
              )}

              {question.choices.map((choice) => {
                const isCorrect = choice.id === question.correctAnswer;
                const isSelected = choice.id === result.submittedAnswer;
                const isStudentCorrect = isCorrect && isSelected;
                const isStudentWrong = !isCorrect && isSelected;

                let rowStyle =
                  "border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]";
                if (isCorrect) {
                  rowStyle =
                    "border-2 border-[var(--color-success-text)] bg-[var(--color-success-bg)]";
                } else if (isStudentWrong) {
                  rowStyle =
                    "border-2 border-[var(--color-error-text)] bg-[var(--color-error-bg)]";
                }

                return (
                  <div
                    key={choice.id}
                    className={`flex flex-wrap items-start justify-between gap-3 rounded-[6px] px-4 py-3 ${rowStyle}`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[13px] font-bold text-[var(--color-brand-navy)]">
                        {choice.id}
                      </span>
                      <span className="pt-0.5 font-[var(--font-reading)] text-[15px] leading-[1.5] text-[var(--color-text-primary)]">
                        <MathText text={choice.text} />
                      </span>
                    </div>

                    {isStudentCorrect && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-bg-surface)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-success-text)]">
                        <CheckCircle2
                          size={14}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Your answer · Correct</span>
                      </span>
                    )}

                    {isCorrect && !isSelected && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-bg-surface)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-success-text)]">
                        <CheckCircle2
                          size={14}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Correct answer</span>
                      </span>
                    )}

                    {isStudentWrong && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-bg-surface)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-error-text)]">
                        <XCircle
                          size={14}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Your answer</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`rounded-[6px] p-3.5 ${
                  result.outcome === "correct"
                    ? "border-2 border-[var(--color-success-text)] bg-[var(--color-success-bg)]"
                    : result.outcome === "incorrect"
                      ? "border-2 border-[var(--color-error-text)] bg-[var(--color-error-bg)]"
                      : "border border-[var(--color-border-control)] bg-[var(--color-bg-page)]"
                }`}
              >
                <p className="text-[13px] font-bold text-[var(--color-brand-navy)]">
                  Your answer
                </p>
                <p className="mt-1 text-[16px] font-bold text-[var(--color-text-primary)] [font-variant-numeric:tabular-nums]">
                  {result.submittedAnswer ?? "No answer submitted"}
                </p>
              </div>

              <div className="rounded-[6px] border-2 border-[var(--color-success-text)] bg-[var(--color-success-bg)] p-3.5">
                <p className="text-[13px] font-bold text-[var(--color-success-text)]">
                  Correct answer
                </p>
                <p className="mt-1 text-[16px] font-bold text-[var(--color-text-primary)] [font-variant-numeric:tabular-nums]">
                  <MathText text={question.acceptedAnswers.displayAnswer} />
                </p>
              </div>
            </div>
          )}

          {/* Explanation Box */}
          <div className="rounded-[6px] border-l-4 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-4 py-3.5">
            <h3 className="text-[14px] font-bold text-[var(--color-brand-navy)]">
              Explanation
            </h3>
            <p className="mt-1.5 font-[var(--font-reading)] text-[15px] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              <MathText text={question.explanation} />
            </p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => onSelectIndex(Math.max(0, activeIndex - 1))}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
              <span>Previous Question</span>
            </button>

            <button
              type="button"
              disabled={activeIndex >= questions.length - 1}
              onClick={() =>
                onSelectIndex(Math.min(questions.length - 1, activeIndex + 1))
              }
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Next Question</span>
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
