import { Link, Navigate, useParams } from "react-router";
import { Row } from "../components/app/Row";
import { usePageMeta } from "../components/app/usePageMeta";
import { LessonText } from "../components/practice/LessonText";
import { LESSON_PAGES, PAGES } from "../config/pages";
import { CATALOG_TOPICS } from "../data/catalog";
import { LESSONS } from "../data/lessons";

const TOPICS = CATALOG_TOPICS.filter(({ slug }) => slug in LESSONS);

/** /lessons/<slug>: how to solve one skill's questions, for students who find or share it */
export function LessonPage() {
  const { slug = "" } = useParams();
  const topic = TOPICS.find((one) => one.slug === slug);
  usePageMeta(...(topic ? LESSON_PAGES[slug] : PAGES["/practice"]));
  if (!topic) return <Navigate to="/practice" replace />;

  return (
    <div className="a-page a-lesson-page">
      <header>
        <p className="a-sub">{topic.section === "rw" ? "Reading and Writing" : "Math"} · about 1 minute</p>
        <h1 className="a-h1">How to solve {topic.skill}</h1>
        <p className="a-lede">{LESSONS[slug].ask}</p>
      </header>
      {/* A new lesson starts with its answer hidden */}
      <LessonText key={slug} lesson={LESSONS[slug]} heading="h2" />
      <Link to={`/practice/topic/${slug}`} className="a-btn a-btn-primary">
        Practice {topic.skill}
      </Link>
      <section aria-labelledby="more-lessons">
        <h2 id="more-lessons" className="a-h2">
          More lessons
        </h2>
        <ul className="a-list">
          {/* In the order the lessons are written down, as in the panel's data */}
          {Object.keys(LESSONS).flatMap((other) => {
            const skill = TOPICS.find((one) => one.slug === other)?.skill;
            return skill && other !== slug
              ? [
                  <li key={other}>
                    <Row title={skill} to={`/lessons/${other}`} />
                  </li>,
                ]
              : [];
          })}
        </ul>
      </section>
    </div>
  );
}
