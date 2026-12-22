import { useEffect, useLayoutEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import { PageTransition } from "./components/app/PageTransition";
import { AppShell } from "./components/app/AppShell";
import { TodayPage } from "./pages/TodayPage";
import { PracticePage } from "./pages/PracticePage";
import { ProgressPage } from "./pages/ProgressPage";
import { MistakesPage } from "./pages/MistakesPage";
import { MistakeReviewPage } from "./pages/MistakeReviewPage";
import { DailyPage } from "./pages/DailyPage";
import { TopicPracticePage } from "./pages/TopicPracticePage";
import { AboutPage } from "./pages/AboutPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { PracticeTestPage } from "./pages/PracticeTestPage";
import { ExamRunPage } from "./pages/ExamRunPage";
import { SavedRunReviewPage } from "./pages/SavedRunReviewPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { AccountPage } from "./pages/AccountPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { HomePage } from "./pages/HomePage";
import { loadRunHistory } from "./storage/storage-service";
import { backfillActivity } from "./progress/activity";
import { backfillMistakes } from "./progress/mistakes";
import { toIsoDay } from "./progress/dates";
import { setPath, start } from "./sync/runtime";
import { useSync } from "./sync/useSync";

/** Seeds the activity log and mistakes queue from older saved runs; a no-op once they exist */
function backfillFromHistory() {
  const { runs } = loadRunHistory();
  backfillActivity(runs);
  backfillMistakes(runs, toIsoDay(new Date()));
  return true;
}

export default function App() {
  // Before the first render, so every page (and a run finished on first visit) sees the seeded data
  useState(backfillFromHistory);

  const { pathname } = useLocation();
  const { progressVersion } = useSync();
  // Sync must know about an exam screen before anything on it can be overwritten
  useLayoutEffect(() => setPath(pathname), [pathname]);
  useEffect(() => {
    void start();
  }, []);

  return (
    // A sync that changed this browser's progress remounts the page, so it reads the new values
    <Routes key={progressVersion}>
      <Route path="/" element={<HomePage />} />
      <Route element={<AppShell />}>
        <Route path="/app" element={<TodayPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/mistakes" element={<MistakesPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/review/:runId" element={<SavedRunReviewPage />} />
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
            <DailyPage />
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
            <ExamRunPage key="intro" runType="intro" />
          </PageTransition>
        }
      />
      <Route
        path="/run/rw"
        element={
          <PageTransition>
            <ExamRunPage key="rw" runType="rw" />
          </PageTransition>
        }
      />
      <Route
        path="/run/math"
        element={
          <PageTransition>
            <ExamRunPage key="math" runType="math" />
          </PageTransition>
        }
      />
    </Routes>
  );
}
