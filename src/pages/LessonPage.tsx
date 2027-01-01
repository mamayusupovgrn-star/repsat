import { Link, Navigate, useParams } from "react-router";
import { Row } from "../components/app/Row";
import { usePageMeta } from "../components/app/usePageMeta";
import { MathText } from "../components/exam/MathText";
import { LessonText } from "../components/practice/LessonText";
import { lessonName, LESSON_PAGES, PAGES } from "../config/pages";
import { CATALOG_TOPICS } from "../data/catalog";
import { LESSONS } from "../data/lessons";

/** /lessons/<slug>: how to solve one skill's questions, for students who find or share it */
export function LessonPage() {
  const { slug = "" } = useParams();
  const topic = CATALOG_TOPICS.find((one) => one.slug === slug);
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
