import { TEST_DAY_PACE, type PracticeStats } from "../../progress/stats";

function PaceLine({ label, pace, target }: { label: string; pace: number | null; target: number }) {
  return (
    <span className="a-pace">
      <span>{label}</span>
      {pace === null ? (
        <span className="a-sub">not yet</span>
      ) : (
        <strong className="a-num" data-fast={pace <= target}>
          {pace} s <span className="a-sub">/ {target} s</span>
        </strong>
      )}
    </span>
  );
}

/** Runs, hours, accuracy and pace against the test-day clock */
export function StatsRow({ stats }: { stats: PracticeStats }) {
  if (stats.runs === 0) {
    return (
      <section className="a-card a-rise" aria-label="Practice totals">
        <p className="a-empty">No tests yet. Finish a Reading &amp; Writing or Math module to fill these in.</p>
      </section>
    );
  }

  return (
    <section className="a-stats" aria-label="Practice totals">
      <div className="a-card a-stat a-rise" style={{ "--i": 0 } as React.CSSProperties}>
        <p className="a-stat-label">Tests finished</p>
        <p className="a-big a-num">{stats.runs}</p>
      </div>
      <div className="a-card a-stat a-rise" style={{ "--i": 1 } as React.CSSProperties}>
        <p className="a-stat-label">Hours practiced</p>
        <p className="a-big a-num">{(stats.seconds / 3600).toFixed(1)}</p>
      </div>
      <div className="a-card a-stat a-rise" style={{ "--i": 2 } as React.CSSProperties}>
        <p className="a-stat-label">Accuracy</p>
        <p className="a-big a-num">{stats.accuracy === null ? "—" : `${stats.accuracy}%`}</p>
      </div>
      <div className="a-card a-stat a-rise" style={{ "--i": 3 } as React.CSSProperties}>
        <p className="a-stat-label">Pace per question</p>
        <PaceLine label="R&W" pace={stats.pace.rw} target={TEST_DAY_PACE.rw} />
        <PaceLine label="Math" pace={stats.pace.math} target={TEST_DAY_PACE.math} />
      </div>
    </section>
  );
}
