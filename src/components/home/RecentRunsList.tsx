import { Link } from "react-router";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { formatDurationReadable } from "../summary/ModuleSummaryScreen";

export interface RecentRunsListProps {
  runs: CompletedRunRecord[];
  onRequestClear: () => void;
}

function formatSavedDate(epochMs: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(epochMs));
}

export function RecentRunsList({ runs, onRequestClear }: RecentRunsListProps) {
  if (runs.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="recent-runs-heading">
      <div className="h-part-head" data-reveal>
        <h2 id="recent-runs-heading">Recent Runs</h2>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="h-small m-0 text-[var(--ink-soft)]">
            Saved only in this browser on this device.
          </p>
          <button
            type="button"
            onClick={onRequestClear}
            className="inline-flex min-h-[44px] items-center rounded-none border-0 ui-btn-ghost ui-btn-discard px-3 text-[15px] font-semibold"
          >
            Clear History
          </button>
        </div>
      </div>

      <ul className="m-0 list-none p-0">
        {runs.map((run, idx) => (
          <li
            key={run.runId}
            className="h-run-row"
            data-reveal
            style={{ "--i": Math.min(idx, 5) } as React.CSSProperties}
          >
            <span className="h-run-soft">
              {formatSavedDate(run.completedAtEpochMs)}
            </span>
            <span>
              {run.moduleTitle}
              <span className="h-run-soft">
                {" · "}
                {run.timingMode === "timed" ? "Timed" : "Untimed"}
              </span>
            </span>
            <span className="font-semibold">
              {run.correctCount} / {run.totalQuestions} · {run.accuracyPercent}%
            </span>
            <span className="h-run-soft">
              {formatDurationReadable(run.elapsedSeconds)}
            </span>
            <span className="h-run-action">
              <Link
                to={`/review/${run.runId}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-none ui-btn-secondary px-5 text-[15px] font-semibold no-underline"
              >
                Review
              </Link>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
