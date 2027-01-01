import { useEffect, useState } from "react";
import { Link } from "react-router";
import { LessonLink } from "../components/app/LessonLink";
import { Row } from "../components/app/Row";
import { TopBar } from "../components/app/TopBar";
import { usePageMeta } from "../components/app/usePageMeta";
import { PublicFooter } from "../components/layout/PublicFooter";
import { lessonName } from "../config/pages";
import { CATALOG_TOPICS, TOTAL_QUESTION_COUNT } from "../data/catalog";
import { loadTopicAnswers } from "../progress/topic-answers";
import { SYNC_CONFIGURED } from "../sync/config";

/** A section's skills by the name shown here: the short names stand where the long ones would, so the files' order reads as no order */
const skillsOf = (section: string) =>
  CATALOG_TOPICS.filter((topic) => topic.section === section).sort((a, b) => lessonName(a).localeCompare(lessonName(b)));
const RW = skillsOf("rw");
const MATH = skillsOf("math");

/** The liquid climbs as a missed question comes back: from the first try on the left to learned on the right */
const CLIMB = "M-2 86C10 84 20 86 32 70S52 50 64 38 82 9 102 7V130H-2Z";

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
        <section className="l-hero a-scene">
          <h1>SAT practice, one question at a time.</h1>
          <p>Choose a skill, answer, and see why. The ones you miss come back until you know them.</p>
          <div className="l-acts">
            <StartButton />
            <Link to="/practice#test" className="a-link">
              Take a full practice test
            </Link>
          </div>
          {/* Plain boxes rise and swell, and the drawings stand still in them, as on Progress */}
          <div className="a-tide l-climb" aria-hidden="true">
            <span className="a-tide-water">
              <span className="a-tide-swell">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d={CLIMB} />
                </svg>
              </span>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d={CLIMB} />
              </svg>
            </span>
          </div>
        </section>

        <section className="l-why a-scene" aria-labelledby="why-heading">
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
                ["Math", MATH],
              ] as const
            ).map(([title, topics]) => (
              <div key={title} data-wide={title === "Math" || undefined}>
                <h3>{title}</h3>
                {/* Every skill, so each one and its lesson can be reached from here. Math has about twice as many, and takes two columns. */}
                <ul className="a-list l-skill-list" style={{ ["--rows" as string]: Math.ceil(topics.length / (title === "Math" ? 2 : 1)) }}>
                  {topics.map((topic) => (
                    <li key={topic.slug} className="a-row-pair">
                      {/* The short name where the full one would take three lines of a column */}
                      <Row title={lessonName(topic)} to={`/practice/topic/${topic.slug}`} />
                      <LessonLink slug={topic.slug} skill={lessonName(topic)} />
                    </li>
                  ))}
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
