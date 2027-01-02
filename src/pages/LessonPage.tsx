import { Link, Navigate, useParams } from "react-router";
import { Liquid } from "../components/app/Liquid";
import { Row } from "../components/app/Row";
import { useInBrowser } from "../components/app/useInBrowser";
import { usePageMeta } from "../components/app/usePageMeta";
import { MathText } from "../components/exam/MathText";
import { LessonText } from "../components/practice/LessonText";
import { lessonName, LESSON_PAGES, PAGES } from "../config/pages";
import { CATALOG_TOPICS } from "../data/catalog";
import { LESSONS } from "../data/lessons";
import { findPoolTopic } from "../data/pool";
import { loadDailyAnswers } from "../progress/daily-answers";
import { gradeAll } from "../progress/stats";
import { loadTopicAnswers } from "../progress/topic-answers";
import { tallySkill } from "../progress/weak-skills";
import { loadRunHistory } from "../storage/storage-service";

/** How the student does on the skill so far, in the liquid under the title. Two answers say too little. */
function Level({ slug }: { slug: string }) {
  const { attempted, correct } = tallySkill(findPoolTopic(slug)!, gradeAll(loadRunHistory().runs, loadTopicAnswers(), loadDailyAnswers()));
  if (attempted < 3) return null;
  return (
    <div className="a-scene a-foot">
      {/* Never so low that its words would stand on the green */}
      <Liquid level={0.42 + (correct / attempted) * 0.5} />
      <p className="a-level a-num">
        You get {Math.round((correct / attempted) * 100)}% of these right ({correct} of {attempted})
      </p>
    </div>
  );
}

/** /lessons/<slug>: how to solve one skill's questions, for students who find or share it */
export function LessonPage() {
  const { slug = "" } = useParams();
  const topic = CATALOG_TOPICS.find((one) => one.slug === slug);
  const inBrowser = useInBrowser();
  usePageMeta(...(topic ? LESSON_PAGES[slug] : PAGES["/practice"]));
  if (!topic) return <Navigate to="/practice" replace />;

  const section = topic.section === "rw" ? "Reading and Writing" : "Math";
  const others = Object.keys(LESSONS)
    .map((other) => CATALOG_TOPICS.find((one) => one.slug === other)!)
    .filter((other) => other.section === topic.section && other !== topic);
  return (
    <div className="a-page a-lesson-page">
      <header className="a-scene">
        <p className="a-sub">{section} · about 1 minute</p>
        <h1 className="a-h1">How to solve {lessonName(topic)}</h1>
        <p className="a-lede">
          <MathText text={LESSONS[slug].ask} />
        </p>
      </header>
      {inBrowser && <Level slug={slug} />}
      {/* A new lesson starts with its answer hidden */}
      <LessonText key={slug} lesson={LESSONS[slug]} heading="h2" />
      <Link to={`/practice/topic/${slug}`} className="a-btn a-btn-primary">
        Practice {lessonName(topic)}
      </Link>
      <section aria-labelledby="more-lessons">
        <h2 id="more-lessons" className="a-h2">
          More {section} lessons
        </h2>
        <ul className="a-list">
          {others.map((other) => (
            <li key={other.slug}>
              <Row title={lessonName(other)} to={`/lessons/${other.slug}`} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
