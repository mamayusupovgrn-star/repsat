import { ViewTransition, useEffect, useMemo, useRef, useState } from "react";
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
  Share2,
  XCircle,
} from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import type {
  GradedQuestionResult,
  RunSubmissionResult,
} from "../../engine/scoring-engine";
import type {
  CompletedRunRecord,
  ToolUsageStats,
} from "../../storage/storage-schema";
import { MathText } from "../exam/MathText";
import { LegalDisclaimer } from "../layout/LegalDisclaimer";
import { QuestionReviewModal } from "./QuestionReviewModal";
import { SyncNudge } from "../sync/SyncNudge";

export type { ToolUsageStats };

export interface ModuleSummaryScreenProps {
  result: RunSubmissionResult;
  questions: Question[];
  toolUsage: ToolUsageStats;
  onOneMoreRun: () => void;
  onSwitchModule?: () => void;
  /** Earlier saved runs of the same module, newest first: for "since your last run" and "new best". */
  earlierRuns?: Array<Pick<CompletedRunRecord, "correctCount" | "elapsedSeconds">>;
  /** Shared with the Recent Tests row, so its score morphs into this one on navigation */
  scoreTransitionName?: string;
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

type RunNumbers = Pick<CompletedRunRecord, "correctCount" | "elapsedSeconds">;

/** True when this run beats every earlier run of the module (and there is at least one). */
export function isNewPersonalBest(current: RunNumbers, earlier: RunNumbers[]): boolean {
  const score = current.correctCount;
  if (score === null || earlier.length === 0) return false;
  return earlier.every((run) => run.correctCount === null || score > run.correctCount);
}

/** Counts 0 → target once on mount; shows the target at once without motion or rAF. */
function useCountUp(target: number, durationMs = 900): number {
  const [value, setValue] = useState(() =>
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function" &&
    window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches
      ? 0
      : target,
  );
  useEffect(() => {
    if (value === target) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Runs once per target; value is only the starting point.
  }, [target, durationMs]);
  return value;
}

/** "+3 correct · 2 min 10 sec faster" compared with the previous run of the module. */
export function describeChangeSinceLastRun(
  current: RunNumbers,
  previous: RunNumbers,
): string {
  const parts: string[] = [];
  if (current.correctCount !== null && previous.correctCount !== null) {
    const delta = current.correctCount - previous.correctCount;
    parts.push(
      delta === 0
        ? "Same score"
        : `${delta > 0 ? "+" : "−"}${Math.abs(delta)} correct`,
    );
  }
  const seconds = Math.round(current.elapsedSeconds - previous.elapsedSeconds);
  parts.push(
    seconds === 0
      ? "same time"
      : `${formatDurationReadable(Math.abs(seconds))} ${seconds < 0 ? "faster" : "slower"}`,
  );
  return parts.join(" · ");
}

function OutcomeBadge({ outcome }: { outcome: GradedQuestionResult["outcome"] }) {
  if (outcome === "correct") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--color-success-text)] bg-[var(--color-success-bg)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-success-text)]">
        <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
        <span>Correct</span>
      </span>
    );
  }
  if (outcome === "incorrect") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-error-text)]">
        <XCircle size={14} strokeWidth={2} aria-hidden="true" />
        <span>Incorrect</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--color-border-control)] bg-[var(--color-bg-page)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-text-secondary)]">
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
  earlierRuns = [],
  scoreTransitionName,
}: ModuleSummaryScreenProps) {
  const previousRun = earlierRuns[0] ?? null;
  const isNewBest = isNewPersonalBest(result, earlierRuns);
  const shownCorrect = useCountUp(result.correctCount ?? 0);
  const [shareState, setShareState] = useState<"idle" | "working" | "failed">("idle");

  const handleShare = async () => {
    setShareState("working");
    const { shareResultCard } = await import("./shareResultCard");
    const ok = await shareResultCard({
      moduleTitle: result.moduleTitle,
      timingMode: result.timingMode,
      correctCount: result.correctCount ?? 0,
      totalQuestions: result.totalQuestions,
      accuracyPercent: result.accuracyPercent ?? 0,
      elapsedSeconds: result.elapsedSeconds,
      isNewBest,
    });
    setShareState(ok ? "idle" : "failed");
  };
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
    <div className="h-liquid r-results mx-auto my-6 flex w-[calc(100%-32px)] max-w-[880px] flex-col gap-5 md:w-full">
      <div className="h-ink r-ink" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {result.expiredByTimer && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-[14px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-4 py-3 text-[15px] font-medium text-[var(--color-error-text)]"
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
        className="r-score x-bar ui-reveal ui-stagger-0 p-6 md:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="summary-eyebrow-heading"
            className="text-[14px] font-bold text-[var(--signal)]"
          >
            PRACTICE TEST COMPLETE
          </h2>

          <span className="inline-flex items-center rounded-[10px] x-label px-3 py-1 text-[13px] font-medium">
            {result.moduleTitle} ·{" "}
            {result.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <ViewTransition name={scoreTransitionName} share="auto" default="none">
          <p className="r-score-num pb-3 font-display text-[80px] font-extrabold leading-[0.9] text-white [font-variant-numeric:tabular-nums] md:text-[112px]">
            {result.correctCount === null ? "–" : shownCorrect} / {result.totalQuestions}
          </p>
          </ViewTransition>
          <p className="font-display text-[44px] font-extrabold leading-none text-[var(--signal)] [font-variant-numeric:tabular-nums] md:text-[60px]">
            {result.accuracyPercent}%
          </p>
        </div>

        {isNewBest && (
          <p className="r-best mt-3">
            New best on {result.moduleTitle.replace(/ Module$/, "")}
          </p>
        )}

        <p className="mt-2 text-[14px] font-normal text-white/75">
          Raw practice accuracy · not an official SAT score
        </p>

        {/* Pacing 2-Column Strip */}
        <div
          className={`mt-5 grid grid-cols-1 gap-3 ${previousRun ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          <div className="rounded-[14px] bg-white/10 px-4 py-3.5">
            <p className="text-[13px] font-medium text-white/75">
              Time spent
            </p>
            <p className="mt-1 text-[18px] font-bold text-white [font-variant-numeric:tabular-nums]">
              {formatDurationReadable(result.elapsedSeconds)}
            </p>
          </div>

          <div className="rounded-[14px] bg-white/10 px-4 py-3.5">
            <p className="text-[13px] font-medium text-white/75">
              Average per question
            </p>
            <p className="mt-1 text-[18px] font-bold text-white [font-variant-numeric:tabular-nums]">
              {formatDurationReadable(result.averageSecondsPerQuestion)}
            </p>
          </div>

          {previousRun && (
            <div className="rounded-[14px] bg-white/10 px-4 py-3.5">
              <p className="text-[13px] font-medium text-white/75">
                Since your last test
              </p>
              <p className="mt-1 text-[18px] font-bold text-[var(--signal)] [font-variant-numeric:tabular-nums]">
                {describeChangeSinceLastRun(result, previousRun)}
              </p>
            </div>
          )}
        </div>
      </section>

      <SyncNudge />

      {/* 2. Tools Used Card (Secondary, Non-Scored) */}
      <section
        aria-labelledby="tools-used-heading"
        className="r-glass ui-reveal ui-stagger-1 p-5 md:p-6"
      >
        <div>
          <h3
            id="tools-used-heading"
            className="text-[14px] font-bold text-[var(--ink)]"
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
        className="r-glass ui-reveal ui-stagger-2 p-5 md:p-6"
      >
        <h3
          id="question-review-heading"
          className="text-[18px] font-bold text-[var(--ink)]"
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
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[10px] px-3.5 py-1.5 text-[14px] ${
                  isActive ? "ui-btn-active font-bold" : "ui-btn-secondary font-medium"
                }`}
              >
                <span>{tab.label}</span>{" "}
                <span className="text-[12px] opacity-80">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {filteredResults.length === 0 ? (
          <p className="r-item px-4 py-4 text-[14px] text-[var(--ink-soft)]">
            No questions match this filter.
          </p>
        ) : (
          <div className="space-y-2.5">
            {filteredResults.map((item) => {
              const questionIndex = item.questionNumber - 1;
              return (
                <div
                  key={item.questionId}
                  className="r-item flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-bold text-[var(--ink)]">
                        Question {item.questionNumber}
                      </span>
                      <span className="text-[13px] font-normal text-[var(--ink-soft)]">
                        {item.domain}
                      </span>
                    </div>

                    <p className="text-[13px] text-[var(--ink-soft)]">
                      <span>Your answer: </span>
                      <strong className="text-[var(--ink)]">
                        {item.submittedAnswer ?? "No answer submitted"}
                      </strong>
                      <span className="mx-1.5">·</span>
                      <span>Correct answer: </span>
                      <strong className="text-[var(--ink)]">
                        <MathText text={item.correctAnswerDisplay} />
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.flagged && (
                      <span className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--color-warning-text)]">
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
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] ui-btn-secondary px-3 py-1.5 text-[13px] font-medium"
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
      <div className="flex flex-wrap items-center gap-3 ui-reveal ui-stagger-3">
        <button
          type="button"
          onClick={onOneMoreRun}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[14px] ui-btn-primary px-5 py-2.5 text-[15px] font-medium"
        >
          <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
          <span>Go again →</span>
        </button>

        {result.correctCount !== null && (
          <button
            type="button"
            onClick={handleShare}
            disabled={shareState === "working"}
            className="r-share inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[14px] px-5 py-2.5 text-[15px] font-semibold"
          >
            <Share2 size={16} strokeWidth={2} aria-hidden="true" />
            <span>
              {shareState === "working"
                ? "Making your card…"
                : shareState === "failed"
                  ? "Couldn't make the card"
                  : "Share result"}
            </span>
          </button>
        )}

        {onSwitchModule ? (
          <button
            type="button"
            onClick={onSwitchModule}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[14px] ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to={otherModulePath}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[14px] ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium no-underline"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        )}

        <Link
          to="/app"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[14px] ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium no-underline"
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
