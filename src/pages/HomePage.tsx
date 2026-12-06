import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { AlertTriangle, ArrowRight, Monitor, X } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { ModulePicker } from "../components/home/ModulePicker";
import { RehearseStrip } from "../components/home/RehearseStrip";
import { ResumeRunBanner } from "../components/home/ResumeRunBanner";
import { RecentRunsList } from "../components/home/RecentRunsList";
import { TimingShowcase } from "../components/home/TimingShowcase";
import { WorkspaceFragment } from "../components/home/WorkspaceFragment";
import { useScrollReveal } from "../components/home/useScrollReveal";
import { TestDateCountdown } from "../components/home/TestDateCountdown";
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
  const rootRef = useRef<HTMLDivElement>(null);
  const motionEnabled = useScrollReveal(rootRef);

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
    <div
      ref={rootRef}
      className={`flex min-h-svh flex-col ui-canvas h-paper theme-auto${motionEnabled ? " h-motion" : ""}`}
    >
      {recoveryVisible && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 bg-[var(--color-warning-bg)] px-[var(--margin)] py-2.5 text-[15px] font-medium text-[var(--color-warning-text)]"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              size={18}
              strokeWidth={2}
              aria-hidden="true"
              className="shrink-0"
            />
            <span>
              We reset a corrupted browser save so RepSAT can continue normally.
            </span>
          </div>

          <button
            type="button"
            aria-label="Dismiss recovery notice"
            onClick={() => setRecoveryVisible(false)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-[var(--color-warning-text)] transition-colors hover:bg-black/5"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      {activeRun && (
        <ResumeRunBanner
          activeRun={activeRun}
          onResume={handleResumeActiveRun}
          onRequestDiscard={() => setDiscardDialogOpen(true)}
        />
      )}

      <PublicHeader />

      <main className="flex-1">
        <div className="h-liquid">
          <div className="h-ink" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <section aria-labelledby="hero-heading" className="h-hero">
            <h1 id="hero-heading" className="h-display h-statement">
              <span className="h-line">
                <span>One More</span>
              </span>{" "}
              <span className="h-line h-line-right">
                <span>Run.</span>
              </span>
            </h1>

            <div className="h-hero-foot">
              <div>
                <p className="h-lead h-hero-sentence m-0">
                  Rehearse the digital SAT&rsquo;s timer, tools and screens in
                  your browser. Free, with no account.
                </p>
                <TestDateCountdown />
                <p className="h-small h-hero-note m-0">
                  <Monitor size={16} strokeWidth={2} aria-hidden="true" />
                  <span>
                    Works on your phone. A laptop or tablet matches test day
                    best.
                  </span>
                </p>
              </div>

              <Link
                to="/run/intro"
                onClick={handleHeroIntroClick}
                className="h-btn ui-btn-primary"
              >
                <span>Start Intro Run — 4 Questions</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <div className="h-modules h-wrap">
            <ModulePicker onStartModule={handleStartModule} />
            <RecentRunsList
              runs={recentRuns}
              onRequestClear={() => setClearHistoryDialogOpen(true)}
            />
          </div>
        </div>

        <section aria-label="The exam workspace" className="h-workspace h-wrap">
          <div data-reveal>
            <WorkspaceFragment />
          </div>
          <div className="h-workspace-caption h-small" data-reveal>
            <span>
              The real Reading &amp; Writing workspace: passage on the left,
              question on the right.
            </span>
            <span>Highlight, cross out, flag, move on.</span>
          </div>
        </section>

        <TimingShowcase />
        <RehearseStrip />
      </main>

      <PublicFooter variant="home" />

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
