import { ViewTransition, type ReactNode } from "react";
import { Route, Routes, useLocation } from "react-router";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { ExamRunPage } from "./pages/ExamRunPage";
import { SavedRunReviewPage } from "./pages/SavedRunReviewPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function RouteReveal({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  // Keyed by path, so a navigation (run in a transition by the router) exits one page and enters the next
  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      <div className="ui-route-enter">{children}</div>
    </ViewTransition>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RouteReveal>
            <HomePage />
          </RouteReveal>
        }
      />
      <Route
        path="/about"
        element={
          <RouteReveal>
            <AboutPage />
          </RouteReveal>
        }
      />
      <Route
        path="/privacy"
        element={
          <RouteReveal>
            <PrivacyPage />
          </RouteReveal>
        }
      />
      <Route
        path="/terms"
        element={
          <RouteReveal>
            <TermsPage />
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
      <Route
        path="/review/:runId"
        element={
          <RouteReveal>
            <SavedRunReviewPage />
          </RouteReveal>
        }
      />
      <Route
        path="*"
        element={
          <RouteReveal>
            <NotFoundPage />
          </RouteReveal>
        }
      />
    </Routes>
  );
}
