import { useEffect, useState } from "react";
import {
  answeredSoFar,
  computeRemainingSeconds,
  formatSecondsMMSS,
  isLost,
} from "../../engine/timer-engine";
import { getBankInfo, runPlace } from "../../data/questions";
import type { ActiveRunState } from "../../storage/storage-schema";

export interface ResumeRunBannerProps {
  activeRun: ActiveRunState;
  onResume: () => void;
  onRequestDiscard: () => void;
}

export function ResumeRunBanner({
  activeRun,
  onResume,
  onRequestDiscard,
}: ResumeRunBannerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() => {
    if (
      activeRun.timingMode !== "timed" ||
      activeRun.deadlineEpochMs === null
    ) {
      return null;
    }
    return computeRemainingSeconds(activeRun.deadlineEpochMs, Date.now());
  });

  useEffect(() => {
    if (
      activeRun.timingMode !== "timed" ||
      activeRun.deadlineEpochMs === null
    ) {
      setRemainingSeconds(null);
      return;
    }

    const deadline = activeRun.deadlineEpochMs;
    const syncRemaining = () => {
      setRemainingSeconds(computeRemainingSeconds(deadline, Date.now()));
    };

    syncRemaining();
    const intervalId = window.setInterval(syncRemaining, 1000);
    window.addEventListener("focus", syncRemaining);
    document.addEventListener("visibilitychange", syncRemaining);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncRemaining);
      document.removeEventListener("visibilitychange", syncRemaining);
    };
  }, [activeRun.timingMode, activeRun.deadlineEpochMs]);

  const { title: moduleTitle, questions } = getBankInfo(activeRun.runType, activeRun.moduleNumber, activeRun.build);
  const isExpiredTimed =
    activeRun.timingMode === "timed" &&
    remainingSeconds !== null &&
    remainingSeconds === 0;
  const answered = answeredSoFar(activeRun);
  const partOfTest = activeRun.build?.startsWith("pt-");
  let outcome = answered === questions.length ? "Every question was answered, so it still counts" : "Open it to see how you did";
  if (partOfTest) outcome = "Your answers are saved and count";
  let open = isExpiredTimed ? (partOfTest ? "Back to your test" : "See your results") : "Resume";
  if (isLost(activeRun, questions.length, Date.now())) {
    outcome = partOfTest ? "It wasn't counted, and you can start it again" : `${answered} of ${questions.length} answered, so it won't get a score`;
    open = partOfTest ? "Back to your test" : "See your answers";
  }

  return (
    <section aria-labelledby="resume-run-heading" className="h-resume">
      <div className="h-resume-inner">
        <div className="min-w-0">
          <h2
            id="resume-run-heading"
            className="h-resume-title"
          >
            {isExpiredTimed ? "Time ran out on this test." : "You have an unfinished practice test."}
          </h2>

          <p className="h-resume-meta">
            <span className="h-resume-strong">{moduleTitle}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>
              {activeRun.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {activeRun.timingMode === "timed" && remainingSeconds !== null ? (
              isExpiredTimed ? (
                <span className="h-resume-strong">
                  {outcome}
                </span>
              ) : (
                <span>
                  <strong className="ui-tabular h-resume-strong">
                    {formatSecondsMMSS(remainingSeconds)}
                  </strong>{" "}
                  remaining
                </span>
              )
            ) : (
              <span className="ui-tabular">
                Untimed · Question {runPlace(activeRun) + 1}
              </span>
            )}
          </p>
        </div>

        <div className="h-resume-actions">
          <button
            type="button"
            onClick={onResume}
            className="rs-btn rs-btn-primary rs-btn-sm"
          >
            {open}
          </button>

          <button
            type="button"
            onClick={onRequestDiscard}
            className="rs-btn rs-btn-ghost rs-btn-sm"
          >
            Discard
          </button>
        </div>
      </div>
    </section>
  );
}
