import { Route, Routes } from "react-router";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { ExamRunPage } from "./pages/ExamRunPage";
import { SavedRunReviewPage } from "./pages/SavedRunReviewPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route
        path="/run/intro"
        element={<ExamRunPage key="intro" runType="intro" />}
      />
      <Route path="/run/rw" element={<ExamRunPage key="rw" runType="rw" />} />
      <Route
        path="/run/math"
        element={<ExamRunPage key="math" runType="math" />}
      />
      <Route path="/review/:runId" element={<SavedRunReviewPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
