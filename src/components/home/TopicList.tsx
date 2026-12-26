import { Row } from "../app/Row";
import { POOL_TOPICS } from "../../data/pool";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { loadTopicAnswers } from "../../progress/topic-answers";
import { buildDomainStats, topicLink } from "../../progress/stats";

const SECTIONS = [
  { title: "Reading and Writing", domains: ["Craft and Structure", "Information and Ideas", "Standard English Conventions", "Expression of Ideas"] },
  { title: "Math", domains: ["Algebra", "Advanced Math", "Problem-Solving and Data Analysis", "Geometry and Trigonometry"] },
];

/** Every skill, grouped the way the SAT groups them */
export function TopicList({ runs }: { runs: CompletedRunRecord[] }) {
  const stats = buildDomainStats(runs);
  const answers = loadTopicAnswers();

  return SECTIONS.map(({ title, domains }) => (
    <section key={title} className="pr-section" aria-label={`${title} skills`}>
      <h2 className="a-section-title">{title}</h2>
      {domains.map((domain) => {
        const stat = stats.find((s) => s.domain === domain);
        return (
          <div key={domain} id={topicLink(domain).split("#")[1]} className="pr-group">
            <div className="a-card-head">
              <h3 className="a-h2">{domain}</h3>
              {stat && <span className="a-sub a-num">{stat.accuracy}% in modules</span>}
            </div>
            <ul className="a-list">
              {POOL_TOPICS.filter((topic) => topic.domain === domain).map((topic) => {
                const done = topic.questions.filter(({ id }) => answers[id]).length;
                const progress = `${done} of ${topic.questions.length} done`;
                return (
                  <li key={topic.slug}>
                    <Row
                      title={topic.skill}
                      side={done > 0 ? progress : `${topic.questions.length} questions`}
                      to={`/practice/topic/${topic.slug}`}
                      label={done > 0 ? `Practice ${topic.skill}, ${progress}` : `Practice ${topic.skill}`}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  ));
}
