import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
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
      <div className="a-page a-doc">
        <header className="a-scene">
          <h1 className="a-h1">Saved test not found</h1>
          <p className="a-lede">
            {signedIn
              ? "This practice test is no longer saved."
              : "This practice test is no longer stored in this browser. Practice history is saved locally on this device only."}
          </p>
        </header>
        <Link to="/app" className="a-btn a-btn-primary">
          Back to Today
        </Link>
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
    <div className="a-page r-saved">
      <header className="a-scene">
        <Link
          to={fullTest ? `/test?id=${fullTest.id}` : "/progress"}
          onClick={(event) => {
            // Opened from there: go back to it, where it was left, instead of opening it once more
            if (!state?.goBack) return;
            event.preventDefault();
            navigate(-1);
          }}
          className="r-back"
        >
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          <span>{fullTest ? "Back to your score" : "Back to Progress"}</span>
        </Link>
        <h1 className="a-h1">Saved Test Review</h1>
      </header>

      <ModuleSummaryScreen
        result={reconstructedResult}
        questions={bank.questions}
        build={record.build}
        // When it was finished stands where a new result says "Practice test complete": one line less over the score
        heading={`${isFinished(record) ? "Completed" : "Time ran out"} ${formatCompletionDateTime(record.completedAtEpochMs)}`}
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
