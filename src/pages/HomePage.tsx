import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AlertTriangle, ArrowRight, Monitor, X } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { ModulePicker } from "../components/home/ModulePicker";
import { HeroWorkspacePreview } from "../components/home/HeroWorkspacePreview";
import { RehearseStrip } from "../components/home/RehearseStrip";
import { ResumeRunBanner } from "../components/home/ResumeRunBanner";
import { RecentRunsList } from "../components/home/RecentRunsList";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import type {
  ActiveRunState,
  CompletedRunRecord,
} from "../storage/storage-schema";
import {
  clearActiveRun,
  clearRunHistory,
  loadActiveRun,
  loadRunHistory,
} from "../storage/storage-service";

function getActiveModuleName(runType: ActiveRunState["runType"]): string {
  if (runType === "intro") return "Intro Mini-Run";
  if (runType === "rw") return "Reading & Writing Module";
  return "Math Module";
}

export function HomePage() {
  const navigate = useNavigate();

  const [initialBoot] = useState(() => ({
    activeResult: loadActiveRun(),
    historyResult: loadRunHistory(),
  }));

  const [activeRun, setActiveRun] = useState<ActiveRunState | null>(
    initialBoot.activeResult.run,
  );
  const [recentRuns, setRecentRuns] = useState<CompletedRunRecord[]>(
    initialBoot.historyResult.runs,
  );
  const [recoveryVisible, setRecoveryVisible] = useState<boolean>(
    initialBoot.activeResult.corrupted || initialBoot.historyResult.corrupted,
  );

  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [clearHistoryDialogOpen, setClearHistoryDialogOpen] = useState(false);
  const [pendingTargetUrl, setPendingTargetUrl] = useState<string | null>(null);

  const handleStartModule = (targetUrl: string) => {
    if (activeRun) {
      setPendingTargetUrl(targetUrl);
      return;
    }
    navigate(targetUrl);
  };

  const handleHeroIntroClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    if (activeRun) {
      event.preventDefault();
      setPendingTargetUrl("/run/intro");
    }
  };

  const handleResumeActiveRun = () => {
    if (!activeRun) return;
    navigate(`/run/${activeRun.runType}?mode=${activeRun.timingMode}`);
  };

  const handleConfirmDiscard = () => {
    clearActiveRun();
    setActiveRun(null);
    setDiscardDialogOpen(false);
  };

  const handleConflictKeepExisting = () => {
    setPendingTargetUrl(null);
    if (activeRun) {
      navigate(`/run/${activeRun.runType}?mode=${activeRun.timingMode}`);
    }
  };

  const handleConflictDiscardAndStart = () => {
    const targetUrl = pendingTargetUrl;
    clearActiveRun();
    setActiveRun(null);
    setPendingTargetUrl(null);
    if (targetUrl) {
      navigate(targetUrl);
    }
  };

  const handleConfirmClearHistory = () => {
    clearRunHistory();
    setRecentRuns([]);
    setClearHistoryDialogOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col lg-canvas">
      <PublicHeader />

      {recoveryVisible && (
        <div className="mx-auto mt-4 w-full max-w-[1120px] px-4 md:px-6">
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-[6px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-warning-text)]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle
                size={18}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0"
              />
              <span>
                We reset a corrupted browser save so RepSAT can continue
                normally.
              </span>
            </div>

            <button
              type="button"
              aria-label="Dismiss recovery notice"
              onClick={() => setRecoveryVisible(false)}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-warning-text)] transition-colors hover:bg-black/5"
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {activeRun && (
        <ResumeRunBanner
          activeRun={activeRun}
          onResume={handleResumeActiveRun}
          onRequestDiscard={() => setDiscardDialogOpen(true)}
        />
      )}

      <main className="mx-auto w-full max-w-[1120px] flex-1 space-y-12 px-4 py-8 md:space-y-16 md:px-6 md:py-12">
        {/* Hero Section */}
        <section
          aria-labelledby="hero-heading"
          className="lg-hero-grid pt-2 md:pt-4 lg-reveal lg-stagger-0"
        >
          <div>
            <h1 id="hero-heading" className="lg-display-h1">
              One More Run.
            </h1>

            <p className="lg-hero-sub mt-5">
              Rehearse the Digital SAT testing experience — timing, navigation,
              and tools — so the interface feels familiar before test day.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/run/intro"
                onClick={handleHeroIntroClick}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] lg-btn-primary px-5 py-3 text-[16px] font-medium no-underline"
              >
                <span>Start Intro Run — 4 Questions</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>

              <a
                href="#modules"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] lg-btn-secondary px-4 py-[10px] text-[15px] font-medium no-underline"
              >
                Explore Full Modules
              </a>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[0.875rem] font-normal leading-[1.5] text-[#475569] sm:items-center">
              <Monitor
                size={16}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-[#2563EB] sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Recommended on desktop or tablet for the most realistic
                split-screen rehearsal.
              </span>
            </p>
          </div>

          <HeroWorkspacePreview />
        </section>

        <div className="lg-reveal lg-stagger-1">
          <ModulePicker onStartModule={handleStartModule} />
        </div>

        <div className="lg-reveal lg-stagger-2">
          <RehearseStrip />
        </div>

        <div className="lg-reveal lg-stagger-3">
          <RecentRunsList
            runs={recentRuns}
            onRequestClear={() => setClearHistoryDialogOpen(true)}
          />
        </div>
      </main>

      <PublicFooter />

      <ConfirmDialog
        isOpen={discardDialogOpen}
        title="Discard unfinished run?"
        body="This will permanently erase your saved progress for this run."
        cancelLabel="Keep Run"
        confirmLabel="Discard Run"
        confirmVariant="destructive"
        onCancel={() => setDiscardDialogOpen(false)}
        onConfirm={handleConfirmDiscard}
      />

      <ConfirmDialog
        isOpen={pendingTargetUrl !== null && activeRun !== null}
        title="Replace unfinished run?"
        body={
          activeRun
            ? `Starting a new run will discard your unfinished ${getActiveModuleName(activeRun.runType)} progress.`
            : ""
        }
        cancelLabel="Resume existing run"
        confirmLabel="Discard and start new"
        confirmVariant="destructive"
        onCancel={handleConflictKeepExisting}
        onConfirm={handleConflictDiscardAndStart}
      />

      <ConfirmDialog
        isOpen={clearHistoryDialogOpen}
        title="Clear all recent runs?"
        body="This will permanently remove your saved practice history from this browser."
        cancelLabel="Cancel"
        confirmLabel="Clear History"
        confirmVariant="destructive"
        onCancel={() => setClearHistoryDialogOpen(false)}
        onConfirm={handleConfirmClearHistory}
      />
    </div>
  );
}
