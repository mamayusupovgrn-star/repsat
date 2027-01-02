import { Link } from "react-router";
import { Row } from "../components/app/Row";
import { useRunStarter } from "../components/app/useRunStarter";
import { DocLayout, DocSection } from "../components/layout/DocLayout";
import { LegalDisclaimer } from "../components/layout/LegalDisclaimer";
import { FaqSection } from "../components/home/FaqSection";
import { feedbackPath } from "../config/site";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { DESMOS_KEY } from "../config/desmos";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../data/catalog";
import { MODULE_NUMBERS } from "../data/questions";
import { WORDS } from "../data/words";
import { SYNC_CONFIGURED } from "../sync/config";

const fmt = (n: number) => n.toLocaleString("en-US");
const MATH_TOPICS = CATALOG_TOPICS.filter((topic) => topic.section === "math").length;

const TOOLS = [
  { title: "Hide the timer until it matters.", note: "It counts down like test day and speaks up with 5 minutes left." },
  { title: "Highlight passages in three colors.", note: "Add a note to any highlight." },
  { title: "Cross out answers you've ruled out.", note: "Undo any of them with one press." },
  { title: "Flag questions to revisit later.", note: "Check Your Work shows every flag and every blank." },
  { title: "Keep a calculator one click away.", note: "With the reference sheet beside it, on every Math question." },
];

export function AboutPage() {
  usePageMeta(...PAGES["/about"]);
  const { start, notice, dialogs } = useRunStarter();
  return (
    <DocLayout
      title="About RepSAT & How It Works"
      lead="Free practice for the digital SAT: original questions, full practice tests, and a list that brings back what you miss."
    >
      {notice}
      <DocSection id="why-repsat-heading" heading="Why RepSAT Exists">
        <p>
          RepSAT means <strong>reps for the SAT</strong>: answer a few questions, see why each answer is right or wrong,
          and meet the ones you missed again in a day or two. It has original questions for all{" "}
          {CATALOG_TOPICS.length} skills, on a screen that works like the real test, so nothing is new on test day.
        </p>
        <p>
          RepSAT is an independent, free practice tool designed to complement
          official Bluebook™ practice, not replace it.
        </p>
      </DocSection>

      <DocSection id="how-to-start-heading" heading="How to Start">
        <ol>
          <li>
            <Link to="/practice">Choose one of the {CATALOG_TOPICS.length} skills</Link> and answer a question. The
            answer and a short explanation come right after.
          </li>
          <li>
            Come back for your mistakes. A question you miss returns in a day or two, then 3 days later, then 7
            days after that, until you know it. On a day with a test they wait one more. When a lot of them wait, you get up
            to 20 a day and work on about 40 at a time.
          </li>
          <li>
            Take a <Link to="/practice#test">full practice test</Link> to see where you stand: 98 questions in 2 h 14
            min, with an estimated score at the end. For less time, take one module of Reading &amp; Writing (27
            questions, 32:00) or Math (22 questions, 35:00), or a short 10-question test.
          </li>
          <li>
            Never seen the digital test? The intro tour shows its tools in 4 questions, with no clock.
          </li>
        </ol>
      </DocSection>

      <DocSection id="includes-heading" heading="What RepSAT Includes">
        <ul>
          <li>
            {SYNC_CONFIGURED
              ? "Free public browser access with no sign-up walls, ads or subscriptions. An account is optional."
              : "Free public browser access with no accounts, sign-up walls, ads or subscriptions."}
          </li>
          <li>
            {fmt(TOTAL_QUESTION_COUNT)} original questions. {fmt(POOL_QUESTION_COUNT)} of them are grouped into{" "}
            {CATALOG_TOPICS.length} skills ({MATH_TOPICS} Math, {CATALOG_TOPICS.length - MATH_TOPICS} Reading &amp;
            Writing), each at three levels of difficulty.
          </li>
          <li>
            A full practice test, with two modules per section. The second gets harder or easier depending on how you
            do in the first, like the real SAT.
          </li>
          <li>
            Shorter tests, timed or untimed: {MODULE_NUMBERS.length} ready-made Reading &amp; Writing modules,{" "}
            {MODULE_NUMBERS.length} ready-made Math modules, tests built from the skill questions at the difficulty
            and length you choose, and the 4-question intro tour.
          </li>
          <li>
            A daily question with a streak, and a Mistakes list that brings back every question you miss until you
            get it right.
          </li>
          <li>
            {WORDS.length} vocabulary words, ten a day, each with a short meaning and an example. The ones you
            don&apos;t know come back as a quick question.
          </li>
          <li>
            Progress by skill and by difficulty, kept in your browser{SYNC_CONFIGURED ? ", or in your account if you sign in" : ""}.
          </li>
          <li>
            Built-in exam tools: a hideable countdown timer with a 5-minute
            alert, a resizable split-screen workspace, R&amp;W highlights and
            notes, Cross-Out Mode with Undo, Mark for Review,{" "}
            {DESMOS_KEY ? "the Desmos graphing calculator" : "an open-source scientific calculator"}, a floating reference sheet, diagram zoom,
            Grid-In validation and Check Your Work.
          </li>
          <li>
            An estimated SAT section score after a full module, and an estimated
            total after a full practice test. These are estimates, not official scores.
          </li>
        </ul>
      </DocSection>


      <DocSection id="timing-heading" heading="Timed like test day">
        <dl className="a-facts">
          <div>
            <dt>Reading &amp; Writing, 27 questions</dt>
            <dd>32:00</dd>
          </div>
          <div>
            <dt>Math, 22 questions</dt>
            <dd>35:00</dd>
          </div>
        </dl>
      </DocSection>

      <DocSection id="tools-heading" heading="Tools From Test Day">
        <ul className="a-list">
          {TOOLS.map((tool) => (
            <li key={tool.title}>
              <Row title={tool.title} note={tool.note} />
            </li>
          ))}
        </ul>
      </DocSection>

      <FaqSection />

      <DocSection id="open-source-notices-heading" heading="Open-Source Notices">
        <p>
          RepSAT runs {SYNC_CONFIGURED || DESMOS_KEY ? "" : "entirely "}in your browser, using open-source libraries and
          self-hosted fonts:
        </p>
        <ul>
          <li>
            <strong>React</strong> (19.3.1, MIT) and{" "}
            <strong>React Router</strong> (8.5.2, MIT) for routing and
            application state.
          </li>
          <li>
            <strong>KaTeX</strong> (0.19.1, MIT) for bundled mathematical
            expression rendering.
          </li>
          <li>
            <strong>Math.js</strong> (15.2.0, Apache-2.0), which includes{" "}
            <code>decimal.js</code> (MIT) and CSparse sparse-matrix routines
            (LGPL-2.1+), powering the {DESMOS_KEY ? "built-in scientific calculator used when you are offline" : "scientific calculator"}.
          </li>
          {DESMOS_KEY && (
            <li>
              The <strong>Desmos graphing calculator</strong> for Math questions is not open source: it is Desmos&apos;s
              own, loaded from desmos.com when you open it and used under Desmos&apos;s terms.
            </li>
          )}
          <li>
            <strong>Lucide React</strong> (1.75.0, ISC) for interface icons.
          </li>
          {SYNC_CONFIGURED && (
            <li>
              <strong>Supabase JS</strong> (2.x, MIT) for optional sign-in and sync, loaded only if you sign in.
            </li>
          )}
          <li>
            <strong>
              Fontsource Archivo, Noto Serif and
              STIX Two Text
            </strong>{" "}
            (5.3.x, SIL Open Font License 1.1) for offline typography.
          </li>
        </ul>
        <p>
          Full pinned package versions and license attributions are recorded in{" "}
          <code className="break-words">THIRD_PARTY_NOTICES.txt</code>.
        </p>
      </DocSection>


      <LegalDisclaimer variant="inline" />

      <section aria-labelledby="about-start-heading" className="a-panel a-deep">
        <h2 id="about-start-heading" className="a-panel-title">
          Start with four questions.
        </h2>
        <div className="a-backup-actions">
          <Link
            to="/run/intro"
            className="a-btn a-btn-primary"
            onClick={(event) => {
              // A new tab stays an ordinary link
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              start("/run/intro");
            }}
          >
            Start the Intro Tour
          </Link>
          <Link to={feedbackPath()} className="a-btn a-btn-ghost">
            Give feedback
          </Link>
        </div>
      </section>
      {dialogs}
    </DocLayout>
  );
}
