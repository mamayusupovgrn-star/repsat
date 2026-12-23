import { Link } from "react-router";
import { topicLink } from "../../progress/stats";

/** One clear next step after a test: the topic with the most missed questions */
export function PracticeNext({ answers }: { answers: Array<{ domain: string; correct: boolean }> }) {
  const topics = new Map<string, { domain: string; missed: number; asked: number }>();
  for (const { domain, correct } of answers) {
    const topic = topics.get(domain) ?? { domain, missed: 0, asked: 0 };
    topic.asked += 1;
    if (!correct) topic.missed += 1;
    topics.set(domain, topic);
  }
  const [most] = [...topics.values()].sort((a, b) => b.missed - a.missed || a.asked - b.asked);
  if (!most?.missed) return null;

  return (
    <section aria-labelledby="practice-next" className="a-panel r-next">
      <div>
        <h2 id="practice-next" className="a-h2">
          Practice next
        </h2>
        <p className="r-label">{`You missed ${most.missed} of ${most.asked} ${most.domain} questions.`}</p>
      </div>
      <Link to={topicLink(most.domain)} className="a-btn a-btn-primary">
        Practice {most.domain}
      </Link>
    </section>
  );
}
