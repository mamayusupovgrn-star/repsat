import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AlertTriangle, ArrowRight, Monitor, X } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { ModulePicker } from "../components/home/ModulePicker";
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
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      {recoveryVisible && (
        <div className="mx-auto mt-4 w-full max-w-[1040px] px-4 md:px-6">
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

      <main className="mx-auto w-full max-w-[1040px] flex-1 space-y-12 px-4 py-8 md:space-y-14 md:px-6 md:py-12">
        {/* Hero Section */}
        <section aria-labelledby="hero-heading">
          <h1
            id="hero-heading"
            className="text-[1.875rem] font-bold leading-[1.15] text-[var(--color-brand-navy)] md:text-[2.5rem]"
          >
            One More Run.
          </h1>

          <p className="mt-4 max-w-[680px] text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)] md:text-[1.125rem]">
            Rehearse the Digital SAT testing experience — timing, navigation,
            and tools — so the interface feels familiar before test day.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/run/intro"
              onClick={handleHeroIntroClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-3 text-[16px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              <span>Start Intro Run — 4 Questions</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>

            <a
              href="#modules"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              Explore Full Modules
            </a>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)] sm:items-center">
            <Monitor
              size={16}
              strokeWidth={2}
              className="mt-0.5 shrink-0 text-[var(--color-brand-primary)] sm:mt-0"
              aria-hidden="true"
            />
            <span>
              Recommended on desktop or tablet for the most realistic
              split-screen rehearsal.
            </span>
          </p>
        </section>

        <ModulePicker onStartModule={handleStartModule} />

        <RehearseStrip />

        <RecentRunsList
          runs={recentRuns}
          onRequestClear={() => setClearHistoryDialogOpen(true)}
        />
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
