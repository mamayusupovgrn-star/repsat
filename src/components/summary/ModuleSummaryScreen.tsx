import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Clock,
  Home,
  RotateCcw,
  Share2,
} from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import { timeSentence } from "../../engine/question-time";
import type { RunSubmissionResult } from "../../engine/scoring-engine";
import { formatClock } from "../../engine/timer-engine";
import type {
  CompletedRunRecord,
  ToolUsageStats,
} from "../../storage/storage-schema";
import { getBankInfo, moduleRunUrl, parseBuildId } from "../../data/questions";
import { nextSet, nextTest } from "../../progress/next-test";
import { estimateModuleScore } from "../../progress/sat-estimate";
import { loadRunHistory } from "../../storage/storage-service";
import { LegalDisclaimer } from "../layout/LegalDisclaimer";
import { PracticeNext } from "./PracticeNext";
import { ScoreHero } from "./ScoreHero";
import { AnswerMap, TimeMap } from "./AnswerMap";
import { AnswerReview, missedIndexes, type ReviewView } from "./AnswerReview";
import { useReviewStep } from "./useReviewStep";
import { SyncNudge } from "../sync/SyncNudge";

export type { ToolUsageStats };

export interface ModuleSummaryScreenProps {
  result: RunSubmissionResult;
  questions: Question[];
  toolUsage: ToolUsageStats;
  onOneMoreRun: () => void;
  /** Opens another test */
  onStart: (url: string) => void;
  /** Earlier saved runs of the same kind, newest first: for "since your last run" and "new best". */
  earlierRuns?: Array<Pick<CompletedRunRecord, "correctCount" | "elapsedSeconds">>;
  /** Shared with the Tests row on Progress, so its score morphs into this one on navigation */
  scoreTransitionName?: string;
  /** A built test or a practice test module, which gives no SAT score of its own */
  build?: string | null;
  /** Just finished, so the score makes its entrance; an old result is simply there */
  fresh?: boolean;
}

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

export function ModuleSummaryScreen({
  result,
  questions,
  toolUsage,
  onOneMoreRun,
  onStart,
  earlierRuns = [],
  scoreTransitionName,
  build,
  fresh = false,
}: ModuleSummaryScreenProps) {
  // Left until the clock ran out: only what was answered is shown, and nothing is scored
  const lost = result.correctCount === null;
  const previousRun = lost ? null : (earlierRuns[0] ?? null);
  const isNewBest = isNewPersonalBest(result, earlierRuns);
  const correct = result.questionResults.filter(({ outcome }) => outcome === "correct").length;
  const section = result.runType === "math" ? "math" : "rw";
  const estimate = build || lost ? null : estimateModuleScore(section, correct, result.totalQuestions);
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
  const { review, open: openReview, close: closeReview } = useReviewStep<{ start: number; view: ReviewView; opener: HTMLElement }>();
  const mistakes = lost ? [] : missedIndexes(result.questionResults);
  // Older tests were saved without the time of each question
  const seconds = result.questionResults.flatMap((item) => item.seconds ?? []);
  const hasTimes = !lost && seconds.length > 0;
  const [showTimes, setShowTimes] = useState(false);
  const openQuestion = (start: number, opener: HTMLElement) => openReview({ start, view: "all", opener });

  const kind = parseBuildId(section, build);

  const inFullTest = build?.startsWith("pt-") ?? false;
  const isRw = result.runType === "rw";
  // Read once: the finished test is in the history by now
  const [next] = useState(() => {
    const { runs } = loadRunHistory();
    const other = isRw ? "math" : "rw";
    const test = nextTest(runs, section, build, result.accuracyPercent);
    const otherSet = nextSet(runs, other);
    return {
      name: test?.name,
      url: test && moduleRunUrl(section, result.timingMode, test.moduleNumber, test.build),
      otherName: otherSet && getBankInfo(other, otherSet).title,
      otherUrl: otherSet && moduleRunUrl(other, "timed", otherSet),
    };
  });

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
          <span>
            {lost
              ? "Time ran out while you were away, so this test has no score."
              : "Time expired — your module was submitted automatically."}
          </span>
        </div>
      )}

      {/* 1. The score: SAT points where the test can give them, right answers where it can't */}
      <section aria-labelledby="summary-eyebrow-heading" className="ui-reveal ui-stagger-0">
        <h2 id="summary-eyebrow-heading" className="r-soft">
          {lost ? "Practice test not finished" : "Practice test complete"}
        </h2>
        <p className="r-soft">
          {result.moduleTitle} · {result.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
        </p>

        {lost ? (
          <p className="r-best">
            {result.answeredCount} of {result.totalQuestions} answered
          </p>
        ) : (
          <ScoreHero
            label={estimate ? `Estimated SAT ${SECTION_NAMES[section]} score` : "Right answers"}
            correct={correct}
            total={result.totalQuestions}
            estimate={estimate && { ...estimate, outOf: 800 }}
            fresh={fresh}
            scoreTransitionName={scoreTransitionName}
          />
        )}

        {isNewBest && <p className="r-best">New best in {result.moduleTitle.replace(/( · Set)? \d+$/, "")}</p>}
        <p className="r-fine">
          {lost
            ? "Questions you didn't get to stay out of your Mistakes. Take the test again when you have the time for all of it."
            : estimate
              ? "Estimated from how many you got right, using the score tables the College Board prints for its practice tests. The real SAT has two modules in each section and weighs every question, so your official score can differ."
            : inFullTest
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
          {lost ? (
            result.answeredCount > 0 && (
              <div>
                <dt>Right answers</dt>
                <dd>
                  {correct} of the {result.answeredCount} you answered
                </dd>
              </div>
            )
          ) : (
            <div>
              <dt>Accuracy</dt>
              <dd>{result.accuracyPercent}%</dd>
            </div>
          )}
          <div>
            <dt>Time spent</dt>
            <dd>{formatDurationReadable(result.elapsedSeconds)}</dd>
          </div>
          {!hasTimes && !lost && (
            <div>
              <dt>Average per question</dt>
              <dd>{formatDurationReadable(result.averageSecondsPerQuestion)}</dd>
            </div>
          )}
          {previousRun && (
            <div>
              <dt>Since your last {kind ? `${kind.level} ${kind.length === "short" ? "short test" : "module"}` : "set"}</dt>
              <dd>{describeChangeSinceLastRun(result, previousRun)}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* 2. Every answer on a map, and the way into the review */}
      <section aria-labelledby="question-review-heading" className="ui-reveal ui-stagger-1">
        <div className="v-head">
          <h3 id="question-review-heading" className="r-title">
            Your answers
          </h3>
          {hasTimes && (
            <div className="v-switch" role="group" aria-label="What the numbers show">
              <button type="button" aria-pressed={!showTimes} onClick={() => setShowTimes(false)}>
                Answers
              </button>
              <button type="button" aria-pressed={showTimes} onClick={() => setShowTimes(true)}>
                Time
              </button>
            </div>
          )}
        </div>
        {hasTimes && <p className="v-lead">{timeSentence(seconds)}</p>}
        <p className="r-soft">
          {showTimes && result.paceSeconds !== null
            ? `To finish on time you have about ${formatClock(result.paceSeconds)} for each question.`
            : "Tap a number to open that question."}
        </p>
        {showTimes ? (
          <TimeMap results={result.questionResults} seconds={seconds} pace={result.paceSeconds} onSelect={openQuestion} />
        ) : (
          <AnswerMap label="Your answers" results={result.questionResults} onSelect={openQuestion} />
        )}
        <div className="v-start">
          {mistakes.length > 0 && (
            <button
              type="button"
              className="a-btn a-btn-primary"
              onClick={(event) => openReview({ start: mistakes[0], view: "mistakes", opener: event.currentTarget })}
            >
              Review {mistakes.length} {mistakes.length === 1 ? "mistake" : "mistakes"}
            </button>
          )}
          <button
            type="button"
            className="a-btn a-btn-ghost"
            onClick={(event) => openReview({ start: 0, view: "all", opener: event.currentTarget })}
          >
            Review all
          </button>
        </div>
      </section>

      <PracticeNext answers={result.questionResults.filter(({ outcome }) => !lost || outcome !== "unanswered").map(({ questionId, domain, outcome }) => ({ questionId, domain, correct: outcome === "correct" }))} />

      <SyncNudge />

      {/* 3. Tools used (secondary, not scored) */}
      <section
        aria-labelledby="tools-used-heading"
        className="ui-reveal ui-stagger-2"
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

      {/* 4. Action Row */}
      <div className="flex flex-wrap items-center gap-3 ui-reveal ui-stagger-3">
        {lost ? null : next.url ? (
          <button
            type="button"
            onClick={() => onStart(next.url!)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 ui-btn-primary px-5 py-2.5 text-[15px] font-medium"
          >
            <span>Start {next.name}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to="/practice#build"
            className="inline-flex min-h-[44px] items-center gap-2 ui-btn-primary px-5 py-2.5 text-[15px] font-medium no-underline"
          >
            <span>Choose another test</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        )}

        {inFullTest ? (
          // One module of a full test can't be taken by itself
          <Link
            to="/practice#test"
            className="inline-flex min-h-[44px] items-center gap-2 ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium no-underline"
          >
            <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
            <span>Take another full test</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={onOneMoreRun}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 ${lost ? "ui-btn-primary" : "ui-btn-secondary"} px-[18px] py-2.5 text-[15px] font-medium`}
          >
            <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
            <span>Take this {build ? "test" : "set"} again</span>
          </button>
        )}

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

        {next.otherUrl && (
          <button
            type="button"
            onClick={() => onStart(next.otherUrl!)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 ui-btn-secondary px-[18px] py-2.5 text-[15px] font-medium"
          >
            <span>Switch to {next.otherName}</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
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

      {review && (
        <AnswerReview
          title={result.moduleTitle}
          questions={questions}
          results={result.questionResults}
          start={review.start}
          startView={review.view}
          opener={review.opener}
          onClose={closeReview}
        />
      )}
    </div>
  );
}
