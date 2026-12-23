import { ViewTransition, useMemo, useRef, useState } from "react";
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
import { estimateModuleScore } from "../../progress/sat-estimate";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";
import { MathText } from "../exam/MathText";
import { LegalDisclaimer } from "../layout/LegalDisclaimer";
import { Medal } from "./Medal";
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
  /** A built test or a practice test module, which gives no SAT score of its own */
  build?: string | null;
  /** Just finished, so the score makes its entrance; an old result is simply there */
  fresh?: boolean;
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

const SECTION_NAMES = { rw: "Reading and Writing", math: "Math" } as const;

/** Share of right answers that earns the medal: 25 of 27, 20 of 22, 9 of 10 */
const MEDAL_SHARE = 0.9;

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
  earlierRuns = [],
  scoreTransitionName,
  build,
  fresh = false,
}: ModuleSummaryScreenProps) {
  const previousRun = earlierRuns[0] ?? null;
  const isNewBest = isNewPersonalBest(result, earlierRuns);
  const correct = result.correctCount ?? 0;
  const section = result.runType === "math" ? "math" : "rw";
  const estimate = build ? null : estimateModuleScore(section, correct, result.totalQuestions);
  const perfect = correct === result.totalQuestions;
  const medal = correct / result.totalQuestions >= MEDAL_SHARE;
  const label = estimate ? `Estimated SAT ${SECTION_NAMES[section]} score` : "Right answers";
  const likely = estimate && `Likely ${estimate.low} to ${estimate.high}, out of 800`;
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
      satScore: estimate && { section: SECTION_NAMES[section], score: estimate.score },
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
    <div className="r-results">
      {result.expiredByTimer && (
        <div
          role="alert"
          className="flex items-center gap-2.5 border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-4 py-3 text-[15px] font-medium text-[var(--color-error-text)]"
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

      {/* 1. The score: SAT points where the test can give them, right answers where it can't */}
      <section aria-labelledby="summary-eyebrow-heading" className="ui-reveal ui-stagger-0">
        <h2 id="summary-eyebrow-heading" className="r-soft">
          Practice test complete
        </h2>
        <p className="r-soft">
          {result.moduleTitle} · {result.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
        </p>

        {medal ? (
          <div className="a-panel r-hero r-hero-medal" data-fresh={fresh}>
            <Medal face={estimate ? String(estimate.score) : `${correct}/${result.totalQuestions}`} perfect={perfect} arrive={fresh} />
            <p className="r-word">{perfect ? "Perfect" : "Outstanding"}</p>
            {estimate && <p className="sr-only">{estimate.score}</p>}
            <p className="r-label">{label}</p>
            {estimate && <p className="r-label">{likely}</p>}
          </div>
        ) : (
          <div className="a-panel r-hero" data-fresh={fresh}>
            <Liquid level={estimate ? (estimate.score - 200) / 600 : correct / result.totalQuestions} />
            <p className="r-label">{label}</p>
            <ViewTransition name={scoreTransitionName} share="auto" default="none">
              <p className="r-score-num">
                {estimate ? (
                  fresh ? <CountUp value={estimate.score} /> : estimate.score
                ) : (
                  `${result.correctCount === null ? "–" : correct} / ${result.totalQuestions}`
                )}
              </p>
            </ViewTransition>
            {estimate && <p className="r-label">{likely}</p>}
          </div>
        )}

        {isNewBest && <p className="r-best">New best on {result.moduleTitle.replace(/ Module$/, "")}</p>}
        <p className="r-fine">
          {estimate
            ? "Estimated from how many you got right, using the score tables the College Board prints for its practice tests. The real SAT has two modules in each section and weighs every question, so your official score can differ."
            : build?.startsWith("pt-")
              ? "This module is part of a full practice test, and the full test has your score."
              : `This test has only ${questions[0]?.difficulty ?? "one kind of"} questions. The real SAT mixes levels, so take a full module to see an SAT score.`}
        </p>

        <dl className="r-facts">
          {estimate && (
            <div>
              <dt>Right answers</dt>
              <dd>
                {correct} of {result.totalQuestions}
              </dd>
            </div>
          )}
          <div>
            <dt>Accuracy</dt>
            <dd>{result.accuracyPercent}%</dd>
          </div>
          <div>
            <dt>Time spent</dt>
            <dd>{formatDurationReadable(result.elapsedSeconds)}</dd>
          </div>
          <div>
            <dt>Average per question</dt>
            <dd>{formatDurationReadable(result.averageSecondsPerQuestion)}</dd>
          </div>
          {previousRun && (
            <div>
              <dt>Since your last test</dt>
              <dd>{describeChangeSinceLastRun(result, previousRun)}</dd>
            </div>
          )}
        </dl>
      </section>

      <SyncNudge />

      {/* 2. Tools Used Card (Secondary, Non-Scored) */}
      <section
        aria-labelledby="tools-used-heading"
        className="ui-reveal ui-stagger-1"
      >
        <div>
          <h3
            id="tools-used-heading"
            className="r-title"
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
        className="ui-reveal ui-stagger-2"
      >
        <h3
          id="question-review-heading"
          className="r-title"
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
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 px-3.5 py-1.5 text-[14px] ${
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
          <div>
            {filteredResults.map((item) => {
              const questionIndex = item.questionNumber - 1;
              return (
                <div
                  key={item.questionId}
                  className="r-item flex flex-wrap items-center justify-between gap-3 py-4"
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
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 ui-btn-secondary px-3 py-1.5 text-[13px] font-medium"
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
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 ui-btn-primary px-5 py-2.5 text-[15px] font-medium"
        >
          <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
          <span>Go again →</span>
        </button>

        {result.correctCount !== null && (
          <button
            type="button"
            onClick={handleShare}
            disabled={shareState === "working"}
            className="ui-btn-secondary inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-5 py-2.5 text-[15px] font-semibold"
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
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to={otherModulePath}
            className="inline-flex min-h-[44px] items-center gap-2 ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium no-underline"
          >
            <span>{otherModuleLabel}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        )}

        <Link
          to="/app"
          className="inline-flex min-h-[44px] items-center gap-2 ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium no-underline"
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
