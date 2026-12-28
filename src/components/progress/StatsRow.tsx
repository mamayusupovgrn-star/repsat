import { CountUp } from "../app/CountUp";
import { TEST_DAY_PACE, type PracticeStats } from "../../progress/stats";

const NAMES = { rw: "Reading and Writing", math: "Math" } as const;

/** Tests, hours in tests and skill practice, accuracy and streak, with the pace against the test-day clock under them */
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

  // Under three minutes it would say 0.0
  const timed = stats.seconds >= 180;
  const hours = (
    <p>
      <b className="a-big"><CountUp value={stats.seconds / 3600} decimals={1} /></b>
      hours
    </p>
  );
  const hoursNote = "Hours count tests and skill practice.";

  return (
    <section className="a-card" aria-labelledby="practice-title">
      <h2 id="practice-title" className="a-h2">
        Your practice
      </h2>
      {stats.runs === 0 ? (
        <>
          {(streak > 0 || timed) && (
            <div className="a-stats">
              {timed && hours}
              {streak > 0 && days}
            </div>
          )}
          <p className="a-empty">
            {timed && `${hoursNote} `}No tests yet. Finish a Reading and Writing or Math module to {streak > 0 || timed ? "fill in the rest" : "fill these in"}.
          </p>
        </>
      ) : (
        <>
          <div className="a-stats">
            <p>
              <b className="a-big"><CountUp value={stats.runs} /></b>
              {stats.runs === 1 ? "test" : "tests"}
            </p>
            {hours}
            <p>
              <b className="a-big">{stats.accuracy === null ? "—" : <CountUp value={stats.accuracy} suffix="%" />}</b>
              right in tests
            </p>
            {days}
          </div>
          <p className="a-sub a-pace">
            {hoursNote}
            {paces.length > 0 && ` Pace per question: ${paces.join(", ")}.`}
          </p>
        </>
      )}
    </section>
  );
}
