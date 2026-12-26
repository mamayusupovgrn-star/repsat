import { Link } from "react-router";
import { SECTION_DOMAINS, topicLink, type DomainStat } from "../../progress/stats";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";

/** Progress before any topic was answered: where to begin */
function FirstStep() {
  return (
    <section className="a-panel a-next" aria-labelledby="first-title">
      <Liquid level={0} />
      <div>
        <h2 id="first-title" className="a-panel-title">
          Fill your first tank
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

/** One tank a topic, filled as far as it was answered right in tests and topic practice. Each opens its skills in Practice. */
export function TopicTanks({ stats }: { stats: DomainStat[] }) {
  const sections = SECTION_DOMAINS.map(({ title, domains }) => (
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
                <Liquid level={stat ? stat.accuracy / 100 : 0} />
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

  return (
    <>
      {stats.length === 0 && <FirstStep />}
      {sections}
    </>
  );
}
