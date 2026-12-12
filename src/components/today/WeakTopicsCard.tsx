import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { accuracyLabel, accuracyTone, type DomainStat } from "../../progress/stats";

/** The three lowest-accuracy topics */
export function WeakTopicsCard({ stats }: { stats: DomainStat[] }) {
  const weakest = stats.slice(0, 3);

  return (
    <section className="a-card a-rise" aria-labelledby="weak-title" style={{ "--i": 3 } as React.CSSProperties}>
      <div className="a-card-head">
        <h2 id="weak-title" className="a-h2">
          Focus next
        </h2>
        {weakest.length > 0 && (
          <Link to="/progress" className="a-link">
            All topics <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        )}
      </div>
      {weakest.length === 0 ? (
        <p className="a-empty">Finish a module to see your weak spots</p>
      ) : (
        <ul className="a-topics">
          {weakest.map((stat, i) => (
            <li key={stat.domain} className="a-topic">
              <div className="a-topic-head">
                <span className="a-topic-name">
                  <span className="a-dot" data-subject={stat.section} />
                  {stat.domain}
                </span>
                <span className="a-topic-pct a-num">{stat.accuracy}%</span>
              </div>
              <div className="a-bar" data-tone={accuracyTone(stat.accuracy)}>
                <span style={{ "--pct": `${stat.accuracy}%`, "--i": i } as React.CSSProperties} />
              </div>
              <p className="a-topic-meta a-num">
                {accuracyLabel(stat.accuracy)} · {stat.correct} of {stat.attempted} right
              </p>
            </li>
          ))}
        </ul>
      )}
      {weakest.length > 0 && (
        <Link to="/mistakes" className="a-btn a-btn-ghost a-btn-block">
          Review mistakes
        </Link>
      )}
    </section>
  );
}
