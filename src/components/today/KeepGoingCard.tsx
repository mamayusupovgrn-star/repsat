import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { POOL_TOPICS } from "../../data/pool";
import { nextLeft, type SavedTopicAnswers } from "../../progress/topic-answers";
import { Liquid } from "../app/Liquid";

/** The topics started last, each a tank filled as far as its questions are done. One tap opens the next question. */
export function KeepGoingCard({ answers }: { answers: SavedTopicAnswers }) {
  const started = POOL_TOPICS.flatMap(({ slug, skill, questions }) => {
    const saved = questions.map(({ id }) => answers[id]);
    const given = saved.filter(Boolean);
    const next = nextLeft(saved.map(Boolean));
    if (given.length === 0 || next === undefined) return [];
    return [{ slug, skill, next, done: given.length, total: questions.length, at: Math.max(...given.map(({ at }) => at)) }];
  })
    .sort((a, b) => b.at - a.at)
    .slice(0, 3);
  if (started.length === 0) return null;

  return (
    <section className="a-card" aria-labelledby="keep-going">
      <h2 id="keep-going" className="a-h2">
        Keep going
      </h2>
      <ul className="a-tanks">
        {started.map(({ slug, skill, next, done, total }) => (
          <li key={slug}>
            <Link to={`/practice/topic/${slug}`} className="a-tank" aria-label={`${skill}, ${done} of ${total} done, Question ${next + 1}`}>
              <Liquid level={done / total} />
              <strong>{skill}</strong>
              <span className="a-num">{`${done} of ${total} done`}</span>
              <span className="a-tank-next a-num">
                Question {next + 1}
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
