import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { moduleRunUrl, savedRunBank, withText } from "../data/questions";
import { scoreCompletedRun } from "../engine/scoring-engine";
import { loadPracticeTests } from "../practice-test/store";
import { isFinished } from "../storage/storage-schema";
import {
  findEarlierRuns,
  getCompletedRunById,
  loadRunHistory,
} from "../storage/storage-service";
import { ModuleSummaryScreen } from "../components/summary/ModuleSummaryScreen";
import { useRunStarter } from "../components/app/useRunStarter";
import { usePageMeta } from "../components/app/usePageMeta";
import { savedToAccount } from "../sync/status";
import { useSync } from "../sync/useSync";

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
  usePageMeta("Test review");
  const signedIn = savedToAccount(useSync());
  const { runId } = useParams();
  const { start, dialogs } = useRunStarter();
  const record = runId ? getCompletedRunById(runId) : null;
  const navigate = useNavigate();
  const { state } = useLocation();
  // The finished full test that this run was a module of
  const fullTest = loadPracticeTests().find(
    (test) => test.completedAtEpochMs !== undefined && Object.values(test.modules).some((module) => module.runId === runId),
  );

  if (!record || record.runType === "intro") {
    return (
      <div className="mx-auto flex w-full max-w-[1040px] flex-col justify-center px-4 py-12 md:px-6">
          <section className="mx-auto w-full max-w-[640px] rounded-2xl ui-glass p-6 md:p-7 ui-reveal ui-stagger-0">
            <FileQuestion
              size={28}
              strokeWidth={2}
              aria-hidden="true"
              className="text-[var(--accent)]"
            />

            <h1 className="x-title mt-3">
              Saved test not found
            </h1>

            <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-[var(--ink-soft)]">
              {signedIn
                ? "This practice test is no longer saved."
                : "This practice test is no longer stored in this browser. Practice history is saved locally on this device only."}
            </p>

            <div className="mt-6">
              <Link
                to="/app"
                className="inline-flex min-h-[44px] items-center justify-center ui-btn-primary px-5 py-2.5 text-[15px] font-medium no-underline"
              >
                Back to Home
              </Link>
            </div>
          </section>
      </div>
    );
  }

  const bank = withText(savedRunBank(record));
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
  const scored = scoreCompletedRun({
    bank,
    timingMode: record.timingMode,
    attempts: reconstructedAttempts,
    questionSeconds: record.questionSeconds,
    startedAtEpochMs,
    submittedAtEpochMs: record.completedAtEpochMs,
    expiredByTimer: record.expiredByTimer,
  });
  // A test left until its clock ran out was saved without a score, and stays without one
  const reconstructedResult = isFinished(record) ? scored : { ...scored, correctCount: null, accuracyPercent: null };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-6 pb-10 md:px-6">
        <div className="relative z-[1] mx-auto mb-2 flex w-[calc(100%-32px)] max-w-[880px] flex-wrap items-center justify-between gap-3 md:w-full">
          <div className="space-y-1">
            <Link
              to={fullTest ? `/test?id=${fullTest.id}` : "/progress"}
              onClick={(event) => {
                // Opened from the score: go back to it, where it was left, instead of opening it once more
                if (!fullTest || !state?.fromScore) return;
                event.preventDefault();
                navigate(-1);
              }}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent)] no-underline hover:underline"
            >
              <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
              <span>{fullTest ? "Back to your score" : "Back to Progress"}</span>
            </Link>

            <h1 className="x-title">
              Saved Test Review
            </h1>
          </div>

          <p className="text-[13px] font-normal text-[var(--ink-soft)]">
            {isFinished(record) ? "Completed" : "Time ran out"} {formatCompletionDateTime(record.completedAtEpochMs)}
          </p>
        </div>

        <ModuleSummaryScreen
          result={reconstructedResult}
          questions={bank.questions}
          toolUsage={record.toolUsage}
          build={record.build}
          scoreTransitionName={`score-${record.runId}`}
          earlierRuns={findEarlierRuns(loadRunHistory().runs, record.runId)}
          onStart={start}
          onOneMoreRun={() =>
            start(
              moduleRunUrl(
                record.runType,
                record.timingMode,
                record.moduleNumber,
                record.build,
              ),
            )
          }
        />
        {dialogs}
    </div>
  );
}
