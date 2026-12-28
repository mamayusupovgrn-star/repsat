import { Row } from "../app/Row";
import { POOL_TOPICS } from "../../data/pool";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { loadDailyAnswers } from "../../progress/daily-answers";
import { loadTopicAnswers } from "../../progress/topic-answers";
import { gradeAll, rightText, SECTION_DOMAINS, statsOf, tally, topicLink } from "../../progress/stats";

/** Every skill, grouped the way the SAT groups them */
export function TopicList({ runs }: { runs: CompletedRunRecord[] }) {
  const answers = loadTopicAnswers();
  const graded = gradeAll(runs, answers, loadDailyAnswers());
  const stats = statsOf(graded);

  return SECTION_DOMAINS.map(({ title, domains }) => (
    <section key={title} className="pr-section" aria-label={`${title} skills`}>
      <h2 className="a-section-title">{title}</h2>
      {domains.map((domain) => {
        const stat = stats.find((s) => s.domain === domain);
        return (
          <div key={domain} id={topicLink(domain).split("#")[1]} className="pr-group">
            <div className="a-card-head">
              <h3 className="a-h2">{domain}</h3>
              {stat && <span className="a-sub a-num">{stat.accuracy}% right</span>}
            </div>
            <ul className="a-list">
              {POOL_TOPICS.filter((topic) => topic.domain === domain).map((topic) => {
                const done = topic.questions.filter(({ id }) => answers[id]).length;
                const progress = `${done} of ${topic.questions.length} done`;
                const ids = new Set(topic.questions.map(({ id }) => id));
                const own = tally(graded.filter(({ questionId }) => ids.has(questionId)));
                const right = own.attempted > 0 && rightText(own);
                return (
                  <li key={topic.slug}>
                    <Row
                      title={topic.skill}
                      note={right}
                      side={done > 0 ? progress : `${topic.questions.length} questions`}
                      to={`/practice/topic/${topic.slug}`}
                      label={[`Practice ${topic.skill}`, done > 0 && progress, right].filter(Boolean).join(", ")}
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
