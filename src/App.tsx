import { useState, ViewTransition, type ReactNode } from "react";
import { Route, Routes, useLocation } from "react-router";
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
import { HomePage } from "./pages/HomePage";
import { loadRunHistory } from "./storage/storage-service";
import { backfillActivity } from "./progress/activity";
import { backfillMistakes } from "./progress/mistakes";
import { toIsoDay } from "./progress/dates";

/** Full-screen pages outside the shell get the same page transition */
function RouteReveal({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      <div className="ui-route-enter">{children}</div>
    </ViewTransition>
  );
}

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

  return (
    <Routes>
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
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route
        path="/daily"
        element={
          <RouteReveal>
            <DailyPage />
          </RouteReveal>
        }
      />
      <Route
        path="/practice/topic/:slug"
        element={
          <RouteReveal>
            <TopicPracticePage />
          </RouteReveal>
        }
      />
      <Route
        path="/mistakes/review"
        element={
          <RouteReveal>
            <MistakeReviewPage />
          </RouteReveal>
        }
      />
      <Route
        path="/test"
        element={
          <RouteReveal>
            <PracticeTestPage />
          </RouteReveal>
        }
      />
      <Route
        path="/run/intro"
        element={
          <RouteReveal>
            <ExamRunPage key="intro" runType="intro" />
          </RouteReveal>
        }
      />
      <Route
        path="/run/rw"
        element={
          <RouteReveal>
            <ExamRunPage key="rw" runType="rw" />
          </RouteReveal>
        }
      />
      <Route
        path="/run/math"
        element={
          <RouteReveal>
            <ExamRunPage key="math" runType="math" />
          </RouteReveal>
        }
      />
    </Routes>
  );
}
