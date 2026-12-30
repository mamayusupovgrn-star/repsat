import { Link } from "react-router";
import { MathText } from "../exam/MathText";
import { lessonName } from "../../config/pages";
import { LESSONS } from "../../data/lessons";
import { POOL_TOPICS, type PoolTopic } from "../../data/pool";

const LEVELS = ["easy", "medium", "hard"] as const;

/**
 * What a skill's page is, under its question: what the questions ask, how many there are, and the ways on to its
 * lesson and to the skills beside it. Without it the page is one question and nothing about the skill.
 */
export function AboutSkill({ topic }: { topic: PoolTopic }) {
  const id = `about-${topic.slug}`;
  const beside = POOL_TOPICS.filter((one) => one.domain === topic.domain && one !== topic);
  const counts = LEVELS.map((level) => `${topic.questions.filter((q) => q.difficulty === level).length} ${level}`).join(", ");
  return (
    <section className="a-about" aria-labelledby={id}>
      <h2 id={id}>About {lessonName(topic)} on the SAT</h2>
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
    </section>
  );
}
