import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Liquid } from "../components/app/Liquid";
import { Row } from "../components/app/Row";
import { TopBar } from "../components/app/TopBar";
import { usePageMeta } from "../components/app/usePageMeta";
import { PublicFooter } from "../components/layout/PublicFooter";
import { CATALOG_TOPICS, TOTAL_QUESTION_COUNT } from "../data/catalog";
import { loadTopicAnswers } from "../progress/topic-answers";
import { SYNC_CONFIGURED } from "../sync/config";

const RW = CATALOG_TOPICS.filter((topic) => topic.section === "rw");
const MATH = CATALOG_TOPICS.filter((topic) => topic.section === "math");
/** Long skill names would break the column's rhythm, so the short ones stand for Math and the last line leads to them all */
const MATH_SHOWN = MATH.filter((topic) => topic.skill.length <= 44).slice(0, RW.length - 1);

/** The first button. A returning student goes on with their last skill, known only once the page is in their browser */
function StartButton() {
  const [topic, setTopic] = useState<{ slug: string; skill: string }>();
  useEffect(() => {
    // The list of questions is big: only a student with saved answers needs it here
    if (Object.keys(loadTopicAnswers()).length === 0) return;
    let left = false;
    import("../progress/started-topics").then(
      ({ topicToContinue }) => !left && setTopic(topicToContinue()),
      () => {}, // offline: the button still leads to Today
    );
    return () => {
      left = true;
    };
  }, []);
  return (
    <Link to={topic ? `/practice/topic/${topic.slug}` : "/app"} className="a-btn a-btn-primary">
      {topic ? `Continue ${topic.skill.length <= 28 ? topic.skill : "practicing"}` : "Start practicing"}
    </Link>
  );
}

/** Drawn at build time (prerender.tsx), so the first drawing may not depend on the visitor's browser or date */
export function HomePage() {
  usePageMeta(null);
  return (
    <div className="app theme-auto">
      <a href="#main" className="a-skip">
        Skip to content
      </a>
      <TopBar home="/">
        {SYNC_CONFIGURED && (
          <Link to="/account" className="a-top-link">
            Sign in
          </Link>
        )}
      </TopBar>

      <main id="main" tabIndex={-1}>
        <section className="l-hero">
          <h1>SAT practice, one question at a time.</h1>
          <p>Choose a skill, answer, and see why. The ones you miss come back until you know them.</p>
          <StartButton />
          <Link to="/practice#test" className="a-link">
            Take a full practice test
          </Link>
          <div className="l-bars" aria-hidden="true">
            {[0.2, 0.52, 0.86].map((level) => (
              <i key={level}>
                <Liquid level={level} />
              </i>
            ))}
          </div>
        </section>

        <section className="l-why" aria-labelledby="why-heading">
          <h2 id="why-heading" className="sr-only">
            When a missed question comes back
          </h2>
          <div>
            <h3>In a day or two</h3>
            <p>Miss a question and it comes back for another try.</p>
          </div>
          <div>
            <h3>3 days later</h3>
            <p>It comes back once you&apos;ve had time to forget.</p>
          </div>
          <div>
            <h3>7 days after that</h3>
            <p>Get it right once more and it leaves your list.</p>
          </div>
        </section>

        <section className="l-skills" aria-labelledby="skills-heading">
          <h2 id="skills-heading">Choose a skill</h2>
          <p className="a-lede">
            {TOTAL_QUESTION_COUNT.toLocaleString("en-US")} original questions, each with a short explanation.{" "}
            {/* With optional sign-in, "no account" would read as "there are none" */}
            {SYNC_CONFIGURED
              ? "Free, no account needed. Sign in only if you want your progress on every device."
              : "Free, no account."}
          </p>
          <div className="l-two">
            {(
              [
                ["Reading and Writing", RW],
                ["Math", MATH_SHOWN],
              ] as const
            ).map(([title, topics]) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul className="a-list">
                  {topics.map((topic) => (
                    <li key={topic.slug}>
                      <Row title={topic.skill} to={`/practice/topic/${topic.slug}`} />
                    </li>
                  ))}
                  {title === "Math" && (
                    <li>
                      <Row title={`All ${MATH.length} math skills`} to="/practice" />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
