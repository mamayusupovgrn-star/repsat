import { Link } from "react-router";
import { CountUp } from "../app/CountUp";
import { accuracyLabel, accuracyTone, topicLink, type DomainStat } from "../../progress/stats";

/** With fewer answers than this, a percentage says little about a topic */
const MIN_ANSWERS = 5;

/** The three lowest-accuracy topics that aren't strong yet, each opening its skills */
export function WeakTopicsCard({ stats }: { stats: DomainStat[] }) {
  const measured = stats.filter(({ attempted }) => attempted >= MIN_ANSWERS);
  const weakest = measured.filter(({ accuracy }) => accuracyTone(accuracy) !== "high").slice(0, 3);

  return (
    <section className="a-card" aria-labelledby="weak-title">
      <div className="a-card-head">
        <h2 id="weak-title" className="a-h2">
          Focus next
        </h2>
        {measured.length > 0 && (
          <Link to="/progress" className="a-link">
            All topics
          </Link>
        )}
      </div>
      {weakest.length === 0 ? (
        <p className="a-empty">
          {measured.length > 0
            ? "No weak spots right now. Topics under 80% show up here."
            : stats.length > 0
              ? `Answer at least ${MIN_ANSWERS} questions in a topic to see how it's going`
              : "Finish a module or practice a topic to see your weak spots"}
        </p>
      ) : (
        <ul className="a-topics">
          {weakest.map((stat, i) => (
            <li key={stat.domain}>
              <Link to={topicLink(stat.domain)} className="a-topic">
                <span className="a-topic-name">{stat.domain}</span>
                <span className="a-bar" data-tone={accuracyTone(stat.accuracy)}>
                  <span style={{ "--pct": `${stat.accuracy}%`, "--i": i } as React.CSSProperties} />
                </span>
                <span className="a-topic-pct a-num"><CountUp value={stat.accuracy} suffix="%" /></span>
                <span className="a-topic-meta a-num">
                  {accuracyLabel(stat.accuracy)} · {stat.correct} of {stat.attempted} right
                </span>
                <span className="a-chev" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
