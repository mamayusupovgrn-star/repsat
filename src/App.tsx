import {
  Link,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from "react-router";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "./components/layout/PublicHeader";
import { PublicFooter } from "./components/layout/PublicFooter";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { NotFoundPage } from "./pages/NotFoundPage";

interface PlaceholderRunPageProps {
  routeName: string;
  readMode?: boolean;
  hasRunId?: boolean;
}

function PlaceholderRunPage({
  routeName,
  readMode = false,
  hasRunId = false,
}: PlaceholderRunPageProps) {
  const [searchParams] = useSearchParams();
  const { runId } = useParams();
  const rawMode = searchParams.get("mode");
  const mode = rawMode === "untimed" ? "untimed" : "timed";
  const resolvedRoute =
    hasRunId && runId ? `/review/${runId}` : routeName;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-4 py-12 md:px-6">
        <section className="max-w-[600px] rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6">
          <p className="inline-block rounded bg-[var(--color-brand-soft)] px-2.5 py-1 text-[0.875rem] font-medium text-[var(--color-brand-navy)]">
            Coming in Stage 3
          </p>

          <h1 className="mt-3 text-[1.75rem] font-bold leading-[1.2] text-[var(--color-brand-navy)] md:text-[2rem]">
            Route: {resolvedRoute}
          </h1>

          {readMode && (
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Selected timing mode:{" "}
              <strong className="text-[var(--color-brand-navy)]">{mode}</strong>
            </p>
          )}

          {hasRunId && runId && (
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Saved run ID:{" "}
              <strong className="text-[var(--color-brand-navy)]">{runId}</strong>
            </p>
          )}

          <p className="mt-3 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
            The interactive exam runner and review screens will be implemented in
            upcoming build stages.
          </p>

          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-3 text-[16px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              <span>Back to Home</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route
        path="/run/intro"
        element={<PlaceholderRunPage routeName="/run/intro" />}
      />
      <Route
        path="/run/rw"
        element={<PlaceholderRunPage routeName="/run/rw" readMode />}
      />
      <Route
        path="/run/math"
        element={<PlaceholderRunPage routeName="/run/math" readMode />}
      />
      <Route
        path="/review/:runId"
        element={<PlaceholderRunPage routeName="/review/:runId" hasRunId />}
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
