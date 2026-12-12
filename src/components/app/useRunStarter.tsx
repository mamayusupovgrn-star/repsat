import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { AlertTriangle, X } from "lucide-react";
import { ResumeRunBanner } from "../home/ResumeRunBanner";
import { ConfirmDialog } from "../exam/ConfirmDialog";
import { getQuestionBank, moduleRunUrl } from "../../data/questions";
import type { ActiveRunState, CompletedRunRecord } from "../../storage/storage-schema";
import { clearActiveRun, loadActiveRun, loadRunHistory, historyWasReset, acknowledgeHistoryReset } from "../../storage/storage-service";

function getActiveModuleName(
  runType: ActiveRunState["runType"],
  moduleNumber?: ActiveRunState["moduleNumber"],
): string {
  return getQuestionBank(runType, moduleNumber).title;
}

export interface RunStarter {
  activeRun: ActiveRunState | null;
  /** Completed runs, newest first, read once on mount */
  runs: CompletedRunRecord[];
  /** Opens a run, asking first if an unfinished run would be replaced */
  start: (targetUrl: string) => void;
  /** Corrupted-save notice and the resume strip for an unfinished run */
  resumeBanner: ReactNode;
  dialogs: ReactNode;
}

/** The unfinished-run logic every page that starts a run shares */
export function useRunStarter(): RunStarter {
  const navigate = useNavigate();
  const [boot] = useState(() => ({ active: loadActiveRun(), history: loadRunHistory() }));
  const [activeRun, setActiveRun] = useState<ActiveRunState | null>(boot.active.run);
  const [recoveryVisible, setRecoveryVisible] = useState(
    boot.active.corrupted || boot.history.corrupted || historyWasReset(),
  );
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingTargetUrl, setPendingTargetUrl] = useState<string | null>(null);

  const resumeUrl = (run: ActiveRunState) =>
    moduleRunUrl(run.runType, run.timingMode, run.moduleNumber);

  const start = (targetUrl: string) => {
    if (activeRun) {
      setPendingTargetUrl(targetUrl);
      return;
    }
    navigate(targetUrl);
  };

  const handleConfirmDiscard = () => {
    clearActiveRun();
    setActiveRun(null);
    setDiscardDialogOpen(false);
  };

  const handleConflictKeepExisting = () => {
    setPendingTargetUrl(null);
    if (activeRun) navigate(resumeUrl(activeRun));
  };

  const handleConflictDiscardAndStart = () => {
    const targetUrl = pendingTargetUrl;
    clearActiveRun();
    setActiveRun(null);
    setPendingTargetUrl(null);
    if (targetUrl) navigate(targetUrl);
  };

  const resumeBanner = (
    <>
      {recoveryVisible && (
        <div role="status" aria-live="polite" className="a-notice">
          <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          <span>We reset a corrupted browser save so RepSAT can continue normally.</span>
          <button
            type="button"
            aria-label="Dismiss recovery notice"
            onClick={() => {
              acknowledgeHistoryReset();
              setRecoveryVisible(false);
            }}
            className="a-notice-close"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}
      {activeRun && (
        <ResumeRunBanner
          activeRun={activeRun}
          onResume={() => navigate(resumeUrl(activeRun))}
          onRequestDiscard={() => setDiscardDialogOpen(true)}
        />
      )}
    </>
  );

  const dialogs = (
    <>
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
            ? `Starting a new run will discard your unfinished ${getActiveModuleName(activeRun.runType, activeRun.moduleNumber)} progress.`
            : ""
        }
        cancelLabel="Resume existing run"
        confirmLabel="Discard and start new"
        confirmVariant="destructive"
        onCancel={handleConflictKeepExisting}
        onConfirm={handleConflictDiscardAndStart}
      />
    </>
  );

  return { activeRun, runs: boot.history.runs, start, resumeBanner, dialogs };
}
