import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { MathText } from "../exam/MathText";
import { lessonName } from "../../config/pages";
import { LESSONS } from "../../data/lessons";
import { POOL_TOPICS, type PoolTopic } from "../../data/pool";

const LEVELS = ["easy", "medium", "hard"] as const;

/**
 * What a skill's page is, under its question: what the questions ask, how many there are, and the ways on to its
 * lesson and to the skills beside it. Without it the page is one question and nothing about the skill.
 * Folded until the student opens it, so nothing of it is in the way of solving. A fold keeps its text in the page,
 * where a search engine reads it.
 *
 * In the top bar it is a button beside Directions, and opens over the page: under the answers, even one line of it
 * made some questions scroll that used to fit a laptop. A phone's bar has no room, so there it is one line after the
 * answers, where the page scrolls anyway.
 */
export function AboutSkill({ topic, inBar }: { topic: PoolTopic; inBar?: boolean }) {
  const id = `about-${topic.slug}`;
  const fold = useRef<HTMLDetailsElement>(null);
  // Over the page, it closes as the student goes back to the question
  useEffect(() => {
    if (!inBar) return;
    const close = (event: Event) => {
      const box = fold.current;
      if (!box?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.contains(event.target as Node)) box.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [inBar]);
  const name = `${lessonName(topic)} on the SAT`;
  const beside = POOL_TOPICS.filter((one) => one.domain === topic.domain && one !== topic);
  const counts = LEVELS.map((level) => `${topic.questions.filter((q) => q.difficulty === level).length} ${level}`).join(", ");
  return (
    <section className="a-about" aria-labelledby={id}>
      <details ref={fold}>
        <summary>
          {/* The bar has room for one word: the skill's name is in the bar already */}
          <h2 id={id}>About {inBar ? <span className="sr-only">{name}</span> : name}</h2>
        </summary>
        <div>
          <p>
            <MathText text={LESSONS[topic.slug].ask} />
          </p>
          <p>
            {topic.questions.length} original questions: {counts}.
          </p>
          <nav aria-label={`More on ${lessonName(topic)}`}>
            <Link to={`/lessons/${topic.slug}`} className="a-link">
              Read the 1-minute lesson
            </Link>
            {/* Named, or the names beside the lesson read as parts of it */}
            <span>Related skills</span>
            {beside.map((one) => (
              <Link key={one.slug} to={`/practice/topic/${one.slug}`} className="a-link">
                {lessonName(one)}
              </Link>
            ))}
            <Link to="/practice" className="a-link">
              All {POOL_TOPICS.length} skills
            </Link>
          </nav>
        </div>
      </details>
    </section>
  );
}
