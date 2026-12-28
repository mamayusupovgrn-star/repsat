import { useState } from "react";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { RecentRunsList } from "../components/home/RecentRunsList";
import { BackupCard } from "../components/progress/BackupCard";
import { ActivityCalendar } from "../components/progress/ActivityCalendar";
import { DifficultySplit } from "../components/progress/DifficultySplit";
import { ScoreCard } from "../components/progress/ScoreCard";
import { StatsRow } from "../components/progress/StatsRow";
import { TopicTanks } from "../components/progress/TopicTanks";
import { loadPracticeTests } from "../practice-test/store";
import { buildScoreHistory } from "../progress/score-history";
import { computeStreak, loadActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { buildDifficultyStats, buildDomainStats, buildPracticeStats } from "../progress/stats";
import { type CompletedRunRecord, RUN_HISTORY_STORAGE_KEY } from "../storage/storage-schema";
import { clearRunHistory, loadRunHistory } from "../storage/storage-service";
import { loadReviewAnswers } from "../progress/review-answers";
import { isTaken, listTests } from "../progress/test-list";
import { loadTopicAnswers } from "../progress/topic-answers";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { forceKeys } from "../sync/runtime";
import { savedToAccount } from "../sync/status";
import { useSync } from "../sync/useSync";

export function ProgressPage() {
  usePageMeta(...PAGES["/progress"]);
  const [runs, setRuns] = useState<CompletedRunRecord[]>(() => loadRunHistory().runs);
  const [tests] = useState(loadPracticeTests);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const signedIn = savedToAccount(useSync());
  const [today] = useState(() => toIsoDay(new Date()));
  const [log] = useState(loadActivity);
  const [practice] = useState(loadTopicAnswers);
  const [reviews] = useState(loadReviewAnswers);
  const entries = listTests(runs, tests);
  const streak = computeStreak(log, today);

  return (
    <div className="a-page a-progress-page">
      <div className="a-page-head">
        <div>
          <h1 className="a-h1">Progress</h1>
          <p className="a-lede">Built from the tests and practice saved {signedIn ? "to your account" : "in this browser"}.</p>
        </div>
      </div>

      <ScoreCard history={buildScoreHistory(runs, tests)} />
      <TopicTanks stats={buildDomainStats(runs, practice, reviews)} />
      <StatsRow stats={{ ...buildPracticeStats(runs), runs: entries.filter(isTaken).length }} streak={streak.current} />
      <div className="a-halves">
        <ActivityCalendar log={log} today={today} longest={streak.longest} />
        <DifficultySplit stats={buildDifficultyStats(runs, practice, reviews)} />
      </div>
      <RecentRunsList tests={entries} onRequestClear={() => setClearDialogOpen(true)} />
      <BackupCard />

      <ConfirmDialog
        isOpen={clearDialogOpen}
        title="Clear all recent tests?"
        body={`This will permanently remove your saved tests from ${
          signedIn ? "your account and every device" : "this browser"
        }. Your topic practice stays.`}
        cancelLabel="Cancel"
        confirmLabel="Clear History"
        confirmVariant="destructive"
        onCancel={() => setClearDialogOpen(false)}
        onConfirm={() => {
          clearRunHistory();
          // Signed in: the empty history replaces the account's (a no-op when signed out)
          forceKeys([RUN_HISTORY_STORAGE_KEY]);
          setRuns([]);
          setClearDialogOpen(false);
        }}
      />
    </div>
  );
}
