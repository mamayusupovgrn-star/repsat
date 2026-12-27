import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { RecoveryNotice } from "./RecoveryNotice";
import { ResumeRunBanner } from "../home/ResumeRunBanner";
import { ConfirmDialog } from "../exam/ConfirmDialog";
import { getBankInfo, moduleRunUrl } from "../../data/questions";
import type { ActiveRunState, CompletedRunRecord } from "../../storage/storage-schema";
import { clearActiveRun, loadActiveRun, loadRunHistory, historyWasReset, acknowledgeHistoryReset } from "../../storage/storage-service";

function getActiveModuleName(run: ActiveRunState): string {
  return getBankInfo(run.runType, run.moduleNumber, run.build).title;
}

/** The address of an unfinished run, where it goes on */
export const runUrl = (run: ActiveRunState) => moduleRunUrl(run.runType, run.timingMode, run.moduleNumber, run.build);

export interface RunStarter {
  activeRun: ActiveRunState | null;
  /** Completed runs, newest first, read once on mount */
  runs: CompletedRunRecord[];
  /** Opens a run, asking first if an unfinished run would be replaced */
  start: (targetUrl: string) => void;
  /** Corrupted-save notice, for a page without the resume strip */
  notice: ReactNode;
  /** The notice and the resume strip for an unfinished run */
  resumeBanner: ReactNode;
  dialogs: ReactNode;
}

/** The unfinished-run logic every page that starts a run shares. `open` goes to a run once nothing stands in its way. */
export function useRunStarter(open?: (url: string) => void): RunStarter {
  const routerNavigate = useNavigate();
  const navigate = open ?? routerNavigate;
  const [boot] = useState(() => ({ active: loadActiveRun(), history: loadRunHistory() }));
  const [activeRun, setActiveRun] = useState<ActiveRunState | null>(boot.active.run);
  const [recoveryVisible, setRecoveryVisible] = useState(
    boot.active.corrupted || boot.history.corrupted || historyWasReset(),
  );
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingTargetUrl, setPendingTargetUrl] = useState<string | null>(null);

  const start = (targetUrl: string) => {
    // The unfinished test itself just goes on
    if (activeRun && targetUrl !== runUrl(activeRun)) {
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
    if (activeRun) navigate(runUrl(activeRun));
  };

  const handleConflictDiscardAndStart = () => {
    const targetUrl = pendingTargetUrl;
    clearActiveRun();
    setActiveRun(null);
    setPendingTargetUrl(null);
    if (targetUrl) navigate(targetUrl);
  };

  const notice = recoveryVisible && (
    <RecoveryNotice
      onDismiss={() => {
        acknowledgeHistoryReset();
        setRecoveryVisible(false);
      }}
    />
  );
  const resumeBanner = (
    <>
      {notice}
      {activeRun && (
        <ResumeRunBanner
          activeRun={activeRun}
          onResume={() => navigate(runUrl(activeRun))}
          onRequestDiscard={() => setDiscardDialogOpen(true)}
        />
      )}
    </>
  );

  const dialogs = (
    <>
      <ConfirmDialog
        isOpen={discardDialogOpen}
        title="Discard unfinished test?"
        body="This will permanently erase your saved progress for this test."
        cancelLabel="Keep Test"
        confirmLabel="Discard Test"
        confirmVariant="destructive"
        onCancel={() => setDiscardDialogOpen(false)}
        onConfirm={handleConfirmDiscard}
      />
      <ConfirmDialog
        isOpen={pendingTargetUrl !== null && activeRun !== null}
        title="Replace unfinished test?"
        body={
          activeRun
            ? `Starting a new test will discard your unfinished ${getActiveModuleName(activeRun)} progress.`
            : ""
        }
        cancelLabel="Resume existing test"
        confirmLabel="Discard and start new"
        confirmVariant="destructive"
        onCancel={handleConflictKeepExisting}
        onConfirm={handleConflictDiscardAndStart}
      />
    </>
  );

  return { activeRun, runs: boot.history.runs, start, notice, resumeBanner, dialogs };
}
