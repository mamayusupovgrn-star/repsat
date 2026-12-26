import { Link } from "react-router";
import { SECTION_DOMAINS, topicLink, type DomainStat } from "../../progress/stats";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";

/** One tank a topic, filled as far as it was answered right in tests and topic practice. Each opens its skills in Practice. */
export function TopicTanks({ stats }: { stats: DomainStat[] }) {
  if (stats.length === 0) {
    return (
      <section className="a-card" aria-labelledby="topics-title">
        <h2 id="topics-title" className="a-h2">
          Topics
        </h2>
        <p className="a-empty">Finish a module or practice a topic to see how you do in each</p>
      </section>
    );
  }

  return SECTION_DOMAINS.map(({ title, domains }) => (
    <section key={title} className="a-card" aria-label={`${title} topics`}>
      <h2 className="a-h2">{title}</h2>
      <ul className="a-tanks a-tanks-four">
        {domains.map((domain) => {
          const stat = stats.find((s) => s.domain === domain);
          return (
            <li key={domain}>
              <Link
                to={topicLink(domain)}
                className="a-tank"
                aria-label={stat ? `${domain} ${stat.accuracy}% ${stat.correct} of ${stat.attempted} right` : `${domain} Not tried yet`}
              >
                {stat && <Liquid level={stat.accuracy / 100} />}
                <strong>{domain}</strong>
                {stat ? (
                  <span className="a-tank-foot a-num">
                    <b className="a-big">
                      <CountUp value={stat.accuracy} suffix="%" />
                    </b>
                    {stat.correct} of {stat.attempted} right
                  </span>
                ) : (
                  <span className="a-tank-foot">Not tried yet</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
