import { Link } from "react-router";
import { POOL_TOPICS, skillOf } from "../../data/pool";
import { topicLink } from "../../progress/stats";

/** One clear next step after a test: the topic with the most missed questions, and its skill */
export function PracticeNext({ answers }: { answers: Array<{ questionId: string; domain: string; correct: boolean }> }) {
  const topics = new Map<string, { domain: string; missed: number; asked: number }>();
  for (const { domain, correct } of answers) {
    const topic = topics.get(domain) ?? { domain, missed: 0, asked: 0 };
    topic.asked += 1;
    if (!correct) topic.missed += 1;
    topics.set(domain, topic);
  }
  const [most] = [...topics.values()].sort((a, b) => b.missed - a.missed || a.asked - b.asked);
  if (!most?.missed) return null;

  const missed = answers.flatMap(({ questionId, domain, correct }) => (!correct && domain === most.domain ? [skillOf(questionId)] : []));
  const [skill] = POOL_TOPICS.map((topic) => ({ ...topic, missed: missed.filter((slug) => slug === topic.slug).length }))
    .filter((topic) => topic.missed > 0)
    .sort((a, b) => b.missed - a.missed);
  const where = !skill ? "" : skill.missed === most.missed ? `, in ${skill.skill}` : `, ${skill.missed} of them in ${skill.skill}`;

  return (
    <section aria-labelledby="practice-next" className="a-panel a-deep r-next">
      <div>
        <h2 id="practice-next" className="a-h2">
          Practice next
        </h2>
        <p className="r-label">{`You missed ${most.missed} of ${most.asked} ${most.domain} questions${where}.`}</p>
      </div>
      <Link to={skill ? `/practice/topic/${skill.slug}` : topicLink(most.domain)} className="a-btn a-btn-primary">
        Practice {skill?.skill ?? most.domain}
      </Link>
    </section>
  );
}
