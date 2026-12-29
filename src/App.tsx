import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { matchPath, Route, Routes, useLocation } from "react-router";
import { useDrawnVersion } from "./components/app/useDrawnVersion";
import { useToday } from "./components/app/useToday";
import { PageTransition } from "./components/app/PageTransition";
import { AppShell } from "./components/app/AppShell";
import { TodayPage } from "./pages/TodayPage";
import { PracticePage } from "./pages/PracticePage";
import { ProgressPage } from "./pages/ProgressPage";
import { MistakesPage } from "./pages/MistakesPage";
import { MistakeReviewPage } from "./pages/MistakeReviewPage";
import { DailyPage } from "./pages/DailyPage";
import { WordListPage } from "./pages/WordListPage";
import { WordsPage } from "./pages/WordsPage";
import { TopicPracticePage } from "./pages/TopicPracticePage";
import { RandomPracticePage } from "./pages/RandomPracticePage";
import { AboutPage } from "./pages/AboutPage";
import { LessonPage } from "./pages/LessonPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { PracticeTestPage } from "./pages/PracticeTestPage";
import { RunPage } from "./pages/RunPage";
import { SavedRunReviewPage } from "./pages/SavedRunReviewPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { AccountPage } from "./pages/AccountPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { HomePage } from "./pages/HomePage";
import { loadRunHistory, loadTestDate } from "./storage/storage-service";
import { backfillActivity, restOnTestDay } from "./progress/activity";
import { backfillMistakes } from "./progress/mistakes";
import { toIsoDay } from "./progress/dates";
import { settleReviewAnswers, settleTopicAnswers } from "./progress/settle";
import { setPath, start } from "./sync/runtime";
import { useProgressVersion } from "./sync/useSync";
import { loadPageQuestions } from "./page-questions";

/** Seeds the activity log and mistakes queue from older saved runs; a no-op once they exist */
function backfillFromHistory() {
  const { runs } = loadRunHistory();
  backfillActivity(runs);
  backfillMistakes(runs, toIsoDay(new Date()));
  return true;
}

let backfilled = false;

/** Runs before each page opens: the text of the questions it shows, if it isn't here yet */
export function loader({ request }: { request: Request }): Promise<unknown> | null {
  // First, so the mistakes of older runs are in the queue when their text is picked
  if (!backfilled) backfilled = backfillFromHistory();
  const url = new URL(request.url);
  // While practicing, an answer that wasn't checked can still be changed
  if (!matchPath("/practice/:kind/:name", url.pathname)) settleTopicAnswers();
  if (!matchPath("/mistakes/review", url.pathname) && url.searchParams.get("view") !== "fix") settleReviewAnswers();
  return loadPageQuestions(url) ?? null;
}

export default function App() {
  // Before the first render, so every page (and a run finished on first visit) sees the seeded data
  useState(backfillFromHistory);

  const location = useLocation();
  const { pathname } = location;
  const drawnVersion = useDrawnVersion(useProgressVersion(), location);
  const today = useToday();
  const fresh = `${today} ${drawnVersion}`;
  // Before the pages that show the streak
  useMemo(() => restOnTestDay(loadTestDate(), today), [today]);
  // Sync must know about an exam screen before anything on it can be overwritten
  useLayoutEffect(() => setPath(pathname), [pathname]);
  useEffect(() => {
    void start();
  }, []);

  return (
    // A new version remounts the pages that show progress, so they read the new values
    <Routes>
      <Route path="/" element={<HomePage key={drawnVersion} />} />
      <Route element={<AppShell />}>
        {/* A new day opens these pages fresh. The others, a question being answered above all, stay as they are */}
        <Route path="/app" element={<TodayPage key={fresh} />} />
        <Route path="/practice" element={<PracticePage key={drawnVersion} />} />
        <Route path="/mistakes" element={<MistakesPage key={fresh} />} />
        <Route path="/progress" element={<ProgressPage key={fresh} />} />
        <Route path="/review/:runId" element={<SavedRunReviewPage key={drawnVersion} />} />
        <Route path="/lessons/:slug" element={<LessonPage />} />
        <Route path="/words/list" element={<WordListPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route
        path="/daily"
        element={
          <PageTransition>
            <DailyPage key={location.key} />
          </PageTransition>
        }
      />
      <Route
        path="/words"
        element={
          <PageTransition>
            <WordsPage />
          </PageTransition>
        }
      />
      <Route
        path="/practice/topic/:slug"
        element={
          <PageTransition>
            <TopicPracticePage />
          </PageTransition>
        }
      />
      <Route
        path="/practice/random/rw"
        element={
          <PageTransition>
            <RandomPracticePage key="rw" section="rw" title="Random Reading and Writing" />
          </PageTransition>
        }
      />
      <Route
        path="/practice/random/math"
        element={
          <PageTransition>
            <RandomPracticePage key="math" section="math" title="Random Math" />
          </PageTransition>
        }
      />
      <Route
        path="/mistakes/review"
        element={
          <PageTransition>
            <MistakeReviewPage />
          </PageTransition>
        }
      />
      <Route
        path="/test"
        element={
          <PageTransition>
            <PracticeTestPage />
          </PageTransition>
        }
      />
      <Route
        path="/run/intro"
        element={
          <PageTransition>
            <RunPage key="intro" runType="intro" />
          </PageTransition>
        }
      />
      <Route
        path="/run/rw"
        element={
          <PageTransition>
            <RunPage key="rw" runType="rw" />
          </PageTransition>
        }
      />
      <Route
        path="/run/math"
        element={
          <PageTransition>
            <RunPage key="math" runType="math" />
          </PageTransition>
        }
      />
    </Routes>
  );
}
