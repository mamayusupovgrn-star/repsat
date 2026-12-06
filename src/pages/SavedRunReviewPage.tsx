import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { getQuestionBank } from "../data/questions";
import { scoreCompletedRun } from "../engine/scoring-engine";
import {
  findEarlierRuns,
  getCompletedRunById,
  loadRunHistory,
} from "../storage/storage-service";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { ModuleSummaryScreen } from "../components/summary/ModuleSummaryScreen";

function formatCompletionDateTime(epochMs: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(epochMs));
}

export function SavedRunReviewPage() {
  const { runId } = useParams();
  const navigate = useNavigate();
  const record = runId ? getCompletedRunById(runId) : null;

  if (!record || record.runType === "intro") {
    return (
      <div className="flex min-h-svh flex-col ui-canvas theme-auto">
        <PublicHeader />

        <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-4 py-12 md:px-6">
          <section className="mx-auto w-full max-w-[640px] rounded-none ui-glass p-6 md:p-7 ui-reveal ui-stagger-0">
            <FileQuestion
              size={28}
              strokeWidth={2}
              aria-hidden="true"
              className="text-[var(--accent)]"
            />

            <h1 className="x-title mt-3">
              Saved run not found
            </h1>

            <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-[var(--ink-soft)]">
              This practice run is no longer stored in this browser. Practice
              history is saved locally on this device only.
            </p>

            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-none ui-btn-primary px-5 py-2.5 text-[15px] font-medium no-underline"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </main>

        <PublicFooter />
      </div>
    );
  }

  const bank = getQuestionBank(record.runType);
  const flaggedSet = new Set(record.flaggedQuestionIds ?? []);
  const reconstructedAttempts: Record<
    string,
    { answer: string | null; flagged: boolean }
  > = {};

  for (const question of bank.questions) {
    reconstructedAttempts[question.id] = {
      answer: record.submittedAnswers[question.id] ?? null,
      flagged: flaggedSet.has(question.id),
    };
  }

  const startedAtEpochMs =
    record.completedAtEpochMs - record.elapsedSeconds * 1000;
  const reconstructedResult = scoreCompletedRun({
    bank,
    timingMode: record.timingMode,
    attempts: reconstructedAttempts,
    startedAtEpochMs,
    submittedAtEpochMs: record.completedAtEpochMs,
    expiredByTimer: record.expiredByTimer,
  });

  return (
    <div className="flex min-h-svh flex-col ui-canvas theme-auto">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pt-6 pb-10 md:px-6">
        <div className="relative z-[1] mx-auto mb-2 flex w-[calc(100%-32px)] max-w-[880px] flex-wrap items-center justify-between gap-3 md:w-full">
          <div className="space-y-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent)] no-underline hover:underline"
            >
              <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <h1 className="x-title">
              Saved Run Review
            </h1>
          </div>

          <p className="text-[13px] font-normal text-[var(--ink-soft)]">
            Completed {formatCompletionDateTime(record.completedAtEpochMs)}
          </p>
        </div>

        <ModuleSummaryScreen
          result={reconstructedResult}
          questions={bank.questions}
          toolUsage={record.toolUsage}
          scoreTransitionName={`score-${record.runId}`}
          earlierRuns={findEarlierRuns(
            loadRunHistory().runs,
            record.runId,
            record.runType,
          )}
          onOneMoreRun={() =>
            navigate(`/run/${record.runType}?mode=${record.timingMode}`)
          }
        />
      </main>

      <PublicFooter />
    </div>
  );
}
