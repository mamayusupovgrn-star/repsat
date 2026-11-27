import { useId, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Home,
} from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import type { RunSubmissionResult } from "../../engine/scoring-engine";
import { LegalDisclaimer } from "../layout/LegalDisclaimer";
import type { ToolUsageStats } from "../../storage/storage-schema";
import { QuestionReviewModal } from "./QuestionReviewModal";

export interface MiniRunCompleteScreenProps {
  result: RunSubmissionResult;
  questions: Question[];
  toolUsage: ToolUsageStats;
}

export function MiniRunCompleteScreen({
  result,
  questions,
  toolUsage,
}: MiniRunCompleteScreenProps) {
  const answersPanelId = useId();
  const [answersExpanded, setAnswersExpanded] = useState(false);
  const [activeReviewIndex, setActiveReviewIndex] = useState<number | null>(
    null,
  );
  const triggerElRef = useRef<HTMLElement | null>(null);

  const checklistItems = [
    {
      id: "navigation",
      label: "Navigation",
      tried: toolUsage.usedNavigation,
    },
    {
      id: "cross-out",
      label: "Cross-out",
      tried: toolUsage.crossOutsUsed > 0,
    },
    {
      id: "mark-for-review",
      label: "Mark for Review",
      tried: toolUsage.questionsFlagged > 0,
    },
    {
      id: "highlights",
      label: "Highlights",
      tried: toolUsage.highlightsCreated > 0,
    },
    {
      id: "calculator",
      label: "Calculator",
      tried: toolUsage.calculatorOpened,
    },
    {
      id: "grid-in-input",
      label: "Grid-in input",
      tried: toolUsage.gridInEntered,
    },
  ];

  return (
    <div className="mx-auto my-6 flex w-[calc(100%-32px)] max-w-[880px] flex-col gap-5 md:w-full">
      {/* 1. Completion Card */}
      <section
        aria-labelledby="mini-run-complete-heading"
        className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
      >
        <h2
          id="mini-run-complete-heading"
          className="text-[24px] font-bold leading-tight text-[var(--color-brand-navy)]"
        >
          You&apos;re ready for your next run.
        </h2>

        <p className="mt-2 text-[15px] font-normal leading-[1.6] text-[var(--color-text-secondary)]">
          This introductory run is unscored. Here are the testing tools you
          tried during your walkthrough:
        </p>

        {/* 6-Item Tool Checklist */}
        <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {checklistItems.map((item) => (
            <li
              key={item.id}
              className={`flex items-center gap-2.5 rounded-[6px] px-3.5 py-2.5 text-[14px] font-medium ${
                item.tried
                  ? "border border-[var(--color-success-text)] bg-[var(--color-success-bg)] text-[var(--color-success-text)]"
                  : "border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]"
              }`}
            >
              {item.tried ? (
                <>
                  <CheckCircle2
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  <span>{item.label}</span>
                  <span className="sr-only">Tried</span>
                </>
              ) : (
                <>
                  <Circle
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  <span>{item.label}</span>
                  <span className="sr-only">Not tried yet</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Optional 4-Answer Review Toggle Card */}
      <section className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6">
        <button
          type="button"
          aria-expanded={answersExpanded}
          aria-controls={answersPanelId}
          onClick={() => setAnswersExpanded((prev) => !prev)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
        >
          <BookOpen size={16} strokeWidth={2} aria-hidden="true" />
          <span>Review the 4 Answers</span>
        </button>

        {answersExpanded && (
          <div id={answersPanelId} className="mt-4 space-y-2.5">
            {result.questionResults.map((item) => {
              const questionIndex = item.questionNumber - 1;
              return (
                <div
                  key={item.questionId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[15px] font-bold text-[var(--color-brand-navy)]">
                      Question {item.questionNumber} ·{" "}
                      <span className="font-normal text-[var(--color-text-secondary)]">
                        {item.domain}
                      </span>
                    </p>
                    <p className="text-[13px] text-[var(--color-text-secondary)]">
                      Your answer:{" "}
                      <strong className="text-[var(--color-text-primary)]">
                        {item.submittedAnswer ?? "No answer submitted"}
                      </strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Review Question ${item.questionNumber}`}
                    onClick={(event) => {
                      triggerElRef.current = event.currentTarget;
                      setActiveReviewIndex(questionIndex);
                    }}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
                  >
                    <BookOpen size={14} strokeWidth={2} aria-hidden="true" />
                    <span>Review</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Next-Step Action Row */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/run/rw?mode=timed"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-2.5 text-[15px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
        >
          <span>Start Reading &amp; Writing Module</span>
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>

        <Link
          to="/run/math?mode=timed"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
        >
          <span>Start Math Module</span>
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>

        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
        >
          <Home size={16} strokeWidth={2} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* 4. Legal Disclaimer */}
      <LegalDisclaimer variant="inline" />

      <QuestionReviewModal
        isOpen={activeReviewIndex !== null}
        questions={questions}
        questionResults={result.questionResults}
        activeIndex={activeReviewIndex ?? 0}
        unscoredMode={true}
        returnFocusTo={triggerElRef.current}
        onSelectIndex={(idx) => setActiveReviewIndex(idx)}
        onClose={() => setActiveReviewIndex(null)}
      />
    </div>
  );
}
