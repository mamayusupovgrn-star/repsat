import { Link } from "react-router";
import type { GradedAnswer } from "../../progress/stats";
import { MIN_ANSWERS, weakSpots } from "../../progress/weak-skills";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";

/** The three weakest skills, each a tank as full as its answers are right. One tap opens its questions. */
export function WeakSkillsCard({ graded }: { graded: GradedAnswer[] }) {
  const { of, measured, spots } = weakSpots(graded);

  return (
    <section className="a-card a-weak" aria-labelledby="weak-title">
      <div className="a-card-head">
        <h2 id="weak-title" className="a-h2">
          Your weakest {of}
        </h2>
        {measured && (
          <Link to={of === "skills" ? "/practice#skills" : "/progress"} className="a-link">
            All {of}
          </Link>
        )}
      </div>
      {spots.length === 0 ? (
        <p className="a-empty">
          {measured
            ? "No weak spots right now. Skills under 80% show up here."
            : graded.length > 0
              ? `Answer at least ${MIN_ANSWERS} questions in a skill to see how it's going`
              : "Practice a skill or finish a module to see your weak spots"}
        </p>
      ) : (
        <ul className="a-tanks">
          {spots.slice(0, 3).map(({ name, to, accuracy, correct, attempted }) => (
            <li key={name}>
              <Link to={to} className="a-tank" aria-label={`${name}, ${accuracy}%, ${correct} of ${attempted} right`}>
                <Liquid level={accuracy / 100} />
                <strong>{name}</strong>
                <span className="a-big">
                  <CountUp value={accuracy} suffix="%" />
                </span>
                <span className="a-num">{`${correct} of ${attempted} right`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
