import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  Home,
  MinusCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import type {
  GradedQuestionResult,
  RunSubmissionResult,
} from "../../engine/scoring-engine";
import { MathText } from "../exam/MathText";
import { LegalDisclaimer } from "../layout/LegalDisclaimer";
import { QuestionReviewModal } from "./QuestionReviewModal";

export interface ToolUsageStats {
  usedNavigation: boolean;
  highlightsCreated: number;
  crossOutsUsed: number;
  questionsFlagged: number;
  calculatorOpened: boolean;
  referenceSheetOpened: boolean;
  gridInEntered: boolean;
}

export interface ModuleSummaryScreenProps {
  result: RunSubmissionResult;
  questions: Question[];
  toolUsage: ToolUsageStats;
  onOneMoreRun: () => void;
  onSwitchModule?: () => void;
}

type ReviewFilter = "all" | "incorrect" | "unanswered" | "flagged";

export function formatDurationReadable(totalSeconds: number): string {
  const clamped = Number.isFinite(totalSeconds)
    ? Math.max(0, Math.round(totalSeconds))
    : 0;
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins} min ${String(secs).padStart(2, "0")} sec`;
}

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

export function ModuleSummaryScreen({
  result,
  questions,
  toolUsage,
  onOneMoreRun,
  onSwitchModule,
}: ModuleSummaryScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [activeReviewIndex, setActiveReviewIndex] = useState<number | null>(
    null,
  );
  const triggerElRef = useRef<HTMLElement | null>(null);

  const filterCounts = useMemo(() => {
    let incorrect = 0;
    let unanswered = 0;
    let flagged = 0;
    for (const r of result.questionResults) {
      if (r.outcome === "incorrect") incorrect += 1;
      if (r.outcome === "unanswered") unanswered += 1;
      if (r.flagged) flagged += 1;
    }
    return {
      all: result.questionResults.length,
      incorrect,
      unanswered,
      flagged,
    };
  }, [result.questionResults]);

  const filteredResults = useMemo(() => {
    return result.questionResults.filter((item) => {
      if (filter === "incorrect") return item.outcome === "incorrect";
      if (filter === "unanswered") return item.outcome === "unanswered";
      if (filter === "flagged") return item.flagged;
      return true;
    });
  }, [result.questionResults, filter]);

  const filterTabs: Array<{ id: ReviewFilter; label: string; count: number }> = [
    { id: "all", label: "All", count: filterCounts.all },
    { id: "incorrect", label: "Incorrect", count: filterCounts.incorrect },
    { id: "unanswered", label: "Unanswered", count: filterCounts.unanswered },
    { id: "flagged", label: "Flagged", count: filterCounts.flagged },
  ];

  const isRw = result.runType === "rw";
  const otherModulePath = isRw ? "/run/math?mode=timed" : "/run/rw?mode=timed";
  const otherModuleLabel = isRw
    ? "Switch to Math Module"
    : "Switch to Reading & Writing Module";

  return (
    <div className="mx-auto my-6 flex w-[calc(100%-32px)] max-w-[880px] flex-col gap-5 md:w-full">
      {result.expiredByTimer && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-[6px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-4 py-3 text-[15px] font-medium text-[var(--color-error-text)]"
        >
          <Clock
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>Time expired — your module was submitted automatically.</span>
        </div>
      )}

      {/* 1. Score Hero Card */}
      <section
        aria-labelledby="summary-eyebrow-heading"
        className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="summary-eyebrow-heading"
            className="text-[12px] font-bold tracking-[0.08em] uppercase text-[var(--color-brand-primary)]"
          >
            PRACTICE RUN COMPLETE
          </h2>

          <span className="inline-flex items-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-3 py-1 text-[12px] font-medium text-[var(--color-brand-navy)]">
            {result.moduleTitle} ·{" "}
            {result.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-3">
          <p className="text-[32px] font-bold leading-none text-[var(--color-brand-navy)] [font-variant-numeric:tabular-nums] md:text-[40px]">
            {result.correctCount} / {result.totalQuestions}
          </p>
          <p className="text-[22px] font-bold leading-none text-[var(--color-brand-primary)] [font-variant-numeric:tabular-nums]">
            {result.accuracyPercent}%
          </p>
        </div>

        <p className="mt-2 text-[14px] font-normal text-[var(--color-text-secondary)]">
          Raw practice accuracy · not an official SAT score
        </p>

        {/* Pacing 2-Column Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-3.5">
            <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Time spent
            </p>
            <p className="mt-1 text-[18px] font-bold text-[var(--color-brand-navy)] [font-variant-numeric:tabular-nums]">
              {formatDurationReadable(result.elapsedSeconds)}
            </p>
          </div>

          <div className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-3.5">
            <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Average per question
            </p>
            <p className="mt-1 text-[18px] font-bold text-[var(--color-brand-navy)] [font-variant-numeric:tabular-nums]">
              {formatDurationReadable(result.averageSecondsPerQuestion)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Tools Used Card (Secondary, Non-Scored) */}
      <section
        aria-labelledby="tools-used-heading"
        className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
      >
        <div className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-3.5">
          <h3
            id="tools-used-heading"
            className="text-[14px] font-bold text-[var(--color-brand-navy)]"
          >
            Tools used
          </h3>

          <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-normal text-[var(--color-text-primary)]">
            {isRw && (
              <li>
                <span>Highlights: </span>
                <strong>{toolUsage.highlightsCreated}</strong>
              </li>
            )}
            <li>
              <span>Cross-outs: </span>
              <strong>{toolUsage.crossOutsUsed}</strong>
            </li>
            <li>
              <span>Flagged questions: </span>
              <strong>{toolUsage.questionsFlagged}</strong>
            </li>
            {!isRw && (
              <>
                <li>
                  <span>Calculator: </span>
                  <strong>
                    {toolUsage.calculatorOpened ? "Opened" : "Not used"}
                  </strong>
                </li>
                <li>
                  <span>Reference Sheet: </span>
                  <strong>
                    {toolUsage.referenceSheetOpened ? "Opened" : "Not used"}
                  </strong>
                </li>
              </>
            )}
          </ul>
        </div>
      </section>

      {/* 3. Question Review Card */}
      <section
        aria-labelledby="question-review-heading"
        className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
      >
        <h3
          id="question-review-heading"
          className="text-[18px] font-bold text-[var(--color-brand-navy)]"
        >
          Question review
        </h3>

        <div
          role="group"
          aria-label="Filter questions by status"
          className="mt-3 mb-4 flex flex-wrap gap-2"
        >
          {filterTabs.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={`${tab.label} (${tab.count})`}
                aria-pressed={isActive}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[6px] px-3.5 py-1.5 text-[14px] transition-colors ${
                  isActive
                    ? "border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] font-bold text-[var(--color-brand-navy)]"
                    : "border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-brand-soft)]"
                }`}
              >
                <span>{tab.label}</span>{" "}
                <span className="text-[12px] opacity-80">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {filteredResults.length === 0 ? (
          <p className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-4 text-[14px] text-[var(--color-text-secondary)]">
            No questions match this filter.
          </p>
        ) : (
          <div className="space-y-2.5">
            {filteredResults.map((item) => {
              const questionIndex = item.questionNumber - 1;
              return (
                <div
                  key={item.questionId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3 transition-colors hover:border-[var(--color-brand-primary)]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-bold text-[var(--color-brand-navy)]">
                        Question {item.questionNumber}
                      </span>
                      <span className="text-[13px] font-normal text-[var(--color-text-secondary)]">
                        {item.domain}
                      </span>
                    </div>

                    <p className="text-[13px] text-[var(--color-text-secondary)]">
                      <span>Your answer: </span>
                      <strong className="text-[var(--color-text-primary)]">
                        {item.submittedAnswer ?? "No answer submitted"}
                      </strong>
                      <span className="mx-1.5">·</span>
                      <span>Correct answer: </span>
                      <strong className="text-[var(--color-text-primary)]">
                        <MathText text={item.correctAnswerDisplay} />
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.flagged && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--color-warning-text)]">
                        <Flag size={12} strokeWidth={2} aria-hidden="true" />
                        <span>Flagged</span>
                      </span>
                    )}

                    <OutcomeBadge outcome={item.outcome} />

                    <button
                      type="button"
                      aria-label={`Review Question ${item.questionNumber}`}
                      onClick={(event) => {
                        triggerElRef.current = event.currentTarget;
                        setActiveReviewIndex(questionIndex);
                      }}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
                    >
                      <BookOpen
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Review</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Action Row */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOneMoreRun}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
        >
          <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
          <span>One More Run →</span>
        </button>

        {onSwitchModule ? (
          <button
            type="button"
            onClick={onSwitchModule}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to={otherModulePath}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        )}

        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-[18px] py-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
        >
          <Home size={16} strokeWidth={2} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* 5. Legal Notice */}
      <LegalDisclaimer variant="inline" />

      <QuestionReviewModal
        isOpen={activeReviewIndex !== null}
        questions={questions}
        questionResults={result.questionResults}
        activeIndex={activeReviewIndex ?? 0}
        unscoredMode={false}
        returnFocusTo={triggerElRef.current}
        onSelectIndex={(idx) => setActiveReviewIndex(idx)}
        onClose={() => setActiveReviewIndex(null)}
      />
    </div>
  );
}
