import type { ReactNode } from "react";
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
  return (
    <div key={pathname} className="lg-route-enter">
      {children}
    </div>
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
        element={<ExamRunPage key="intro" runType="intro" />}
      />
      <Route path="/run/rw" element={<ExamRunPage key="rw" runType="rw" />} />
      <Route
        path="/run/math"
        element={<ExamRunPage key="math" runType="math" />}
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
