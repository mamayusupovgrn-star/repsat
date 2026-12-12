import { accuracyLabel, accuracyTone, type DomainStat } from "../../progress/stats";

const SECTIONS = [
  { section: "rw", title: "Reading & Writing" },
  { section: "math", title: "Math" },
] as const;

/** Accuracy per topic, weakest first, one card per section */
export function TopicAccuracy({ stats }: { stats: DomainStat[] }) {
  if (stats.length === 0) {
    return (
      <section className="a-card a-rise" aria-labelledby="topics-title">
        <h2 id="topics-title" className="a-h2">
          Accuracy by topic
        </h2>
        <p className="a-empty">Finish a module to see your accuracy by topic</p>
      </section>
    );
  }

  return (
    <div className="a-pair">
      {SECTIONS.map(({ section, title }, cardIndex) => {
        const rows = stats.filter((stat) => stat.section === section);
        return (
          <section
            key={section}
            className="a-card a-rise"
            aria-label={`${section === "rw" ? "Reading & Writing" : "Math"} topics`}
            style={{ "--i": cardIndex } as React.CSSProperties}
          >
            <div className="a-card-head">
              <h2 className="a-h2 a-with-dot">
                <span className="a-dot" data-subject={section} />
                {title}
              </h2>
              <span className="a-sub">Weakest first</span>
            </div>
            {rows.length === 0 ? (
              <p className="a-empty">Finish a {title} module to see these topics.</p>
            ) : (
              <ul className="a-topics">
                {rows.map((stat, i) => (
                  <li key={stat.domain} className="a-topic">
                    <div className="a-topic-head">
                      <span className="a-topic-name">{stat.domain}</span>
                      <span className="a-topic-pct a-num">{stat.accuracy}%</span>
                    </div>
                    <div className="a-bar" data-tone={accuracyTone(stat.accuracy)}>
                      <span style={{ "--pct": `${stat.accuracy}%`, "--i": i } as React.CSSProperties} />
                    </div>
                    <p className="a-topic-meta a-num">
                      <span className="a-chip" data-tone={accuracyTone(stat.accuracy)}>
                        {accuracyLabel(stat.accuracy)}
                      </span>
                      {stat.correct} of {stat.attempted} right
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
