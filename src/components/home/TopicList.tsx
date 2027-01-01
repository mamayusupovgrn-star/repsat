import { LessonLink } from "../app/LessonLink";
import { Row } from "../app/Row";
import { SkillBar } from "../app/SkillBar";
import { lessonName } from "../../config/pages";
import { RandomPiles } from "./RandomPiles";
import { WordsCard } from "./WordsCard";
import { POOL_TOPICS } from "../../data/pool";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { loadDailyAnswers } from "../../progress/daily-answers";
import { loadTopicAnswers } from "../../progress/topic-answers";
import { gradeAll, rightText, SECTION_DOMAINS, statsOf, topicLink } from "../../progress/stats";
import { tallySkill } from "../../progress/weak-skills";

/** Every skill, grouped the way the SAT groups them */
export function TopicList({ runs }: { runs: CompletedRunRecord[] }) {
  const answers = loadTopicAnswers();
  const graded = gradeAll(runs, answers, loadDailyAnswers());
  const stats = statsOf(graded);

  const sections = SECTION_DOMAINS.map(({ title, domains }) => (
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
                const own = tallySkill(topic, graded);
                const right = own.attempted > 0 && rightText(own);
                // Two answers say too little for a percentage
                const bar = own.attempted > 2 && <SkillBar pct={Math.round((own.correct / own.attempted) * 100)} />;
                const questions = `${topic.questions.length} questions`;
                return (
                  <li key={topic.slug} className="a-row-pair">
                    <Row
                      title={lessonName(topic)}
                      note={done > 0 ? progress : right ? questions : undefined}
                      side={bar || right || questions}
                      to={`/practice/topic/${topic.slug}`}
                      label={[`Practice ${topic.skill}`, done > 0 && progress, right].filter(Boolean).join(", ")}
                    />
                    <LessonLink slug={topic.slug} skill={topic.skill} />
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  ));
  return (
    <>
      <div className="a-scene pr-ways">
        <RandomPiles />
        <WordsCard />
      </div>
      <div className="a-cols">{sections}</div>
    </>
  );
}
