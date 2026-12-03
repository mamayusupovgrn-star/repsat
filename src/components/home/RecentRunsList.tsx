import { Link } from "react-router";
import { History, Trash2 } from "lucide-react";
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <History
              size={22}
              strokeWidth={2}
              aria-hidden="true"
              className="text-[var(--color-brand-primary)]"
            />
            <h2
              id="recent-runs-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Recent Runs
            </h2>
          </div>

          <p className="mt-1 text-[14px] font-normal text-[var(--color-text-secondary)]">
            Saved only in this browser on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestClear}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-secondary px-3.5 py-2 text-[14px] font-medium text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)]"
        >
          <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
          <span>Clear History</span>
        </button>
      </div>

      <ul className="mt-4 space-y-2.5">
        {runs.map((run, idx) => (
          <li
            key={run.runId}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[16px] lg-glass lg-card-interactive lg-reveal lg-stagger-${Math.min(idx, 4)} px-[18px] py-3.5`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[16px] font-bold text-[#0F172A]">
                  {run.moduleTitle}
                </span>

                <span className="inline-flex items-center rounded-full border border-[rgba(37,99,235,0.18)] bg-[#EFF6FF] px-2.5 py-0.5 text-[12px] font-medium text-[#1D4ED8]">
                  {run.timingMode === "timed" ? "Timed" : "Untimed"}
                </span>
              </div>

              <p className="text-[13px] font-normal text-[#475569] [font-variant-numeric:tabular-nums]">
                {formatSavedDate(run.completedAtEpochMs)} ·{" "}
                {formatDurationReadable(run.elapsedSeconds)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <p className="text-[15px] font-bold text-[#0F172A] [font-variant-numeric:tabular-nums]">
                {run.correctCount} / {run.totalQuestions} · {run.accuracyPercent}
                %
              </p>

              <Link
                to={`/review/${run.runId}`}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[12px] lg-btn-secondary px-3.5 py-2 text-[14px] font-medium no-underline"
              >
                Review
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
