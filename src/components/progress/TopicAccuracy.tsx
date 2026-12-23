import { CountUp } from "../app/CountUp";
import { accuracyLabel, accuracyTone, type DomainStat } from "../../progress/stats";

const SECTIONS = [
  { section: "rw", title: "Reading & Writing" },
  { section: "math", title: "Math" },
] as const;

/** Accuracy per topic, weakest first, one card per section */
export function TopicAccuracy({ stats }: { stats: DomainStat[] }) {
  if (stats.length === 0) {
    return (
      <section className="a-card" aria-labelledby="topics-title">
        <h2 id="topics-title" className="a-h2">
          Accuracy by topic
        </h2>
        <p className="a-empty">Finish a module to see your accuracy by topic</p>
      </section>
    );
  }

  return (
    <>
      {SECTIONS.map(({ section, title }) => {
        const rows = stats.filter((stat) => stat.section === section);
        return (
          <section
            key={section}
            className="a-card"
            aria-label={`${section === "rw" ? "Reading & Writing" : "Math"} topics`}
          >
            <div className="a-card-head">
              <h2 className="a-h2">{title}</h2>
              <span className="a-sub">Weakest first</span>
            </div>
            {rows.length === 0 ? (
              <p className="a-empty">Finish a {title} module to see these topics.</p>
            ) : (
              <ul className="a-topics">
                {rows.map((stat, i) => (
                  <li key={stat.domain} className="a-topic">
                    <span className="a-topic-name">{stat.domain}</span>
                    <span className="a-bar" data-tone={accuracyTone(stat.accuracy)}>
                      <span style={{ "--pct": `${stat.accuracy}%`, "--i": i } as React.CSSProperties} />
                    </span>
                    <span className="a-topic-pct a-num"><CountUp value={stat.accuracy} suffix="%" /></span>
                    <span className="a-topic-meta a-num">
                      {accuracyLabel(stat.accuracy)} · {stat.correct} of {stat.attempted} right
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
