import { CountUp } from "../app/CountUp";
import { TEST_DAY_PACE, type PracticeStats } from "../../progress/stats";

const NAMES = { rw: "Reading and Writing", math: "Math" } as const;

/** Tests, hours, accuracy and streak, with the pace against the test-day clock under them */
export function StatsRow({ stats, streak }: { stats: PracticeStats; streak: number }) {
  const paces = (["rw", "math"] as const)
    .filter((section) => stats.pace[section] !== null)
    .map((section) => `${stats.pace[section]} s in ${NAMES[section]} (test day allows ${TEST_DAY_PACE[section]} s)`);
  // Practice counts for the streak, so it shows before the first test too
  const days = (
    <p>
      <b className="a-big"><CountUp value={streak} /></b>
      day streak
    </p>
  );

  return (
    <section className="a-card" aria-labelledby="practice-title">
      <h2 id="practice-title" className="a-h2">
        Your practice
      </h2>
      {stats.runs === 0 ? (
        <>
          {streak > 0 && <div className="a-stats">{days}</div>}
          <p className="a-empty">
            No tests yet. Finish a Reading and Writing or Math module to {streak > 0 ? "fill in the rest" : "fill these in"}.
          </p>
        </>
      ) : (
        <>
          <div className="a-stats">
            <p>
              <b className="a-big"><CountUp value={stats.runs} /></b>
              {stats.runs === 1 ? "test" : "tests"}
            </p>
            <p>
              <b className="a-big"><CountUp value={stats.seconds / 3600} decimals={1} /></b>
              hours
            </p>
            <p>
              <b className="a-big">{stats.accuracy === null ? "—" : <CountUp value={stats.accuracy} suffix="%" />}</b>
              right in tests
            </p>
            {days}
          </div>
          {paces.length > 0 && <p className="a-sub a-pace">Pace per question: {paces.join(", ")}.</p>}
        </>
      )}
    </section>
  );
}
