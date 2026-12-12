import { accuracyTone, type DifficultyStats } from "../../progress/stats";

const LEVELS = [
  { level: "easy", label: "Easy" },
  { level: "medium", label: "Medium" },
  { level: "hard", label: "Hard" },
] as const;

export function DifficultySplit({ stats }: { stats: DifficultyStats }) {
  return (
    <section className="a-card a-rise" aria-labelledby="difficulty-title" style={{ "--i": 1 } as React.CSSProperties}>
      <div className="a-card-head">
        <h2 id="difficulty-title" className="a-h2">
          By difficulty
        </h2>
      </div>
      <ul className="a-topics">
        {LEVELS.map(({ level, label }, i) => {
          const { accuracy, attempted, correct } = stats[level];
          return (
            <li key={level} className="a-topic">
              <div className="a-topic-head">
                <span className="a-topic-name">{label}</span>
                <span className="a-topic-pct a-num">{accuracy === null ? "—" : `${accuracy}%`}</span>
              </div>
              <div className="a-bar" data-tone={accuracy === null ? undefined : accuracyTone(accuracy)}>
                <span style={{ "--pct": `${accuracy ?? 0}%`, "--i": i } as React.CSSProperties} />
              </div>
              <p className="a-topic-meta a-num">
                {attempted === 0 ? "Not tried yet" : `${correct} of ${attempted} right`}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
