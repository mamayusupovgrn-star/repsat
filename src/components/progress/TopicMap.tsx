import type { CSSProperties } from "react";
import { Link } from "react-router";
import { SECTION_DOMAINS, topicLink, type Tally, type TopicRow } from "../../progress/stats";
import { DIFFICULTY, LEVELS } from "../practice/difficulty";

/** Progress before any topic was answered: where to begin */
function FirstStep() {
  return (
    <section className="a-panel a-deep a-next" aria-labelledby="first-title">
      <div>
        <h2 id="first-title" className="a-panel-title">
          Start with one topic
        </h2>
        <p className="a-sub">Practice any topic, or take a module to get an estimated SAT score too.</p>
      </div>
      <div className="a-due-actions">
        <Link to="/practice#skills" className="a-btn a-btn-primary">
          Choose a skill
        </Link>
        <Link to="/practice#modules" className="a-btn a-btn-ghost">
          Take a module
        </Link>
      </div>
    </section>
  );
}

/** The greener, the stronger: from no green at 30% right to all of it at 100% */
function LevelCell({ correct, attempted }: Tally) {
  if (attempted === 0) {
    return (
      <td data-few>
        <span aria-hidden="true">–</span>
        <span className="sr-only">not tried yet</span>
      </td>
    );
  }
  const title = `${correct} of ${attempted} right`;
  // One or two answers are too few for a percentage
  if (attempted < 3) {
    return (
      <td data-few title={title}>
        {correct}/{attempted}
      </td>
    );
  }
  const pct = Math.round((correct / attempted) * 100);
  return (
    <td title={title} style={{ "--fill": `${Math.max(0, Math.round((pct - 30) / 0.7))}%` } as CSSProperties}>
      {pct}%
    </td>
  );
}

function Lately({ row }: { row: TopicRow | undefined }) {
  if (!row) return "Not tried yet";
  if (row.change === 0) return `${row.correct} of ${row.attempted} right`;
  return (
    <>
      <span aria-hidden="true">{row.change > 0 ? "↑" : "↓"} </span>
      <span className="sr-only">{row.change > 0 ? "Up " : "Down "}</span>
      {Math.abs(row.change)} points lately
    </>
  );
}

const UNTRIED: Tally = { attempted: 0, correct: 0 };

/** Each topic by difficulty, the weakest first. A topic opens its skills in Practice. */
export function TopicMap({ rows }: { rows: TopicRow[] }) {
  return (
    <>
      {rows.length === 0 && <FirstStep />}
      <div className="a-cols">
        {SECTION_DOMAINS.map(({ title, domains }) => {
          const tried = rows.filter((row) => domains.includes(row.domain)).map((row) => row.domain);
          return (
            <section key={title} className="a-card a-map-card" aria-label={`${title} topics`}>
              <h2 className="a-h2">{title}</h2>
              <div className="a-map-scroll">
                <table className="a-map a-num">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="sr-only">Topic</span>
                      </th>
                      {LEVELS.map((level) => (
                        <th key={level} scope="col">
                          {DIFFICULTY[level]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...new Set([...tried, ...domains])].map((domain) => {
                      const row = rows.find((r) => r.domain === domain);
                      return (
                        <tr key={domain}>
                          <th scope="row">
                            <Link to={topicLink(domain)}>{domain}</Link>
                            <small>
                              <Lately row={row} />
                            </small>
                          </th>
                          {LEVELS.map((level) => (
                            <LevelCell key={level} {...(row?.levels[level] ?? UNTRIED)} />
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
      {rows.length > 0 && (
        <p className="a-sub a-map-note">
          The greener a box, the stronger you are there.
          {rows.some((row) => row.change !== 0) && " Arrows compare your last two weeks with the time before, at the same difficulty."}
        </p>
      )}
    </>
  );
}
