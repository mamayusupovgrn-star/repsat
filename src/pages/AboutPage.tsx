import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { DocLayout, DocSection } from "../components/layout/DocLayout";
import { LegalDisclaimer } from "../components/layout/LegalDisclaimer";
import { WorkspaceFragment } from "../components/home/WorkspaceFragment";
import { FaqSection } from "../components/home/FaqSection";
import { RehearseStrip } from "../components/home/RehearseStrip";
import { TimingShowcase } from "../components/home/TimingShowcase";
import { feedbackPath, SECONDARY_PHRASE } from "../config/site";
import { usePageMeta } from "../components/app/usePageMeta";
import { DESMOS_KEY } from "../config/desmos";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../data/catalog";
import { MODULE_NUMBERS } from "../data/questions";
import { SYNC_CONFIGURED } from "../sync/config";

const fmt = (n: number) => n.toLocaleString("en-US");
const MATH_TOPICS = CATALOG_TOPICS.filter((topic) => topic.section === "math").length;

export function AboutPage() {
  usePageMeta("How it works", "How Repset works: original digital SAT questions, the test-day tools, and a mistakes list that brings every miss back until you get it right.");
  return (
    <DocLayout
      title="About Repset & How It Works"
      lead="A free rehearsal room for the digital SAT: the timer, the split screen and the tools, so none of them is new on test day."
      closing={
        <>
          <TimingShowcase />
          <RehearseStrip />
          <FaqSection />
          <div className="h-wrap d-body">
            <DocSection id="open-source-notices-heading" heading="Open-Source Notices">
              <p>
                Repset runs {SYNC_CONFIGURED || DESMOS_KEY ? "" : "entirely "}in your browser, using open-source libraries and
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
                    Fontsource Archivo, Big Shoulders, Public Sans, Noto Serif and
                    STIX Two Text
                  </strong>{" "}
                  (5.3.x, SIL Open Font License 1.1) for offline typography.
                </li>
              </ul>
              <p className="d-note">
                Full pinned package versions and license attributions are recorded in{" "}
                <code>THIRD_PARTY_NOTICES.txt</code>.
              </p>
            </DocSection>

            <div className="h-grid d-section">
              <div className="d-text">
                <LegalDisclaimer variant="inline" />
              </div>
          </div>
          </div>
          <section
            aria-labelledby="about-start-heading"
            className="d-band theme-light"
          >
            <div className="h-wrap h-grid d-band-inner">
              <h2 id="about-start-heading" className="h-head" data-reveal>
                Start with four questions.
              </h2>
              <div
                className="d-cta"
                data-reveal
                style={{ "--i": 1 } as React.CSSProperties}
              >
                <Link to="/run/intro" className="h-btn ui-btn-primary">
                  <span>Start the Intro Tour — 4 Questions</span>
                  <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
                </Link>
                <Link to={feedbackPath()} className="h-btn d-btn-plain">
                  <span>Report an issue / Give feedback</span>
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </>
      }
    >
      <figure className="d-figure" data-reveal>
        <WorkspaceFragment />
        <figcaption className="h-small">
          The Reading &amp; Writing workspace, as you&rsquo;ll use it: passage
          left, question right, timer on top.
        </figcaption>
      </figure>

      <DocSection id="why-repsat-heading" heading="Why Repset Exists">
        <p>
          Repset means <strong>a set of reps</strong>: practice the
          test&rsquo;s mechanics in short, repeatable sets until the digital
          testing environment feels natural. Most SAT
          preparation focuses on content knowledge and question volume. Repset
          focuses on the mechanics of taking a digital exam (timing,
          split-screen reading, navigation and the built-in tools) so interface
          friction disappears on test day.
        </p>
        <p>
          Repset is an independent, free practice tool designed to complement
          official Bluebook™ practice, not replace it.
        </p>
      </DocSection>

      <DocSection id="how-to-start-heading" heading="How to Start">
        <ol>
          <li>
            Take the 4-question untimed intro tour to get used to
            split-screen passages, highlighting, Cross-Out Mode, the
            calculator and Grid-In entry.
          </li>
          <li>
            Practise by skill: pick one of the {CATALOG_TOPICS.length} skills and work through its questions, with
            the answer and a short explanation after each one.
          </li>
          <li>
            Take a timed or untimed practice test: a full module of Reading &amp; Writing (27 questions, 32:00) or
            Math (22 questions, 35:00), or a short 10-question test.
          </li>
          <li>
            Review your answers on the end-of-test summary. Questions you miss go to your Mistakes list and come
            back until you get them right. Then &ldquo;{SECONDARY_PHRASE}&rdquo;
          </li>
        </ol>
      </DocSection>

      <DocSection id="includes-heading" heading="What Repset Includes">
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
            Practice tests, timed or untimed: {MODULE_NUMBERS.length} ready-made Reading &amp; Writing modules,{" "}
            {MODULE_NUMBERS.length} ready-made Math modules, tests built from the skill questions at the difficulty
            and length you choose, and the 4-question intro tour.
          </li>
          <li>
            A daily question with a streak, and a Mistakes list that brings back every question you miss until you
            get it right.
          </li>
          <li>
            Progress by skill and by difficulty, kept in your browser, with a backup file you can save and restore.
          </li>
          <li>
            Built-in exam tools: a hideable countdown timer with a 5-minute
            alert, a resizable split-screen workspace, R&amp;W highlights and
            notes, Cross-Out Mode with Undo, Mark for Review,{" "}
            {DESMOS_KEY ? "the Desmos graphing calculator" : "an open-source scientific calculator"}, a floating reference sheet, diagram zoom,
            Grid-In validation and Check Your Work.
          </li>
          <li>
            Raw practice accuracy and question-by-question review only, with no
            official scaled 400–1600 SAT score predictions.
          </li>
        </ul>
      </DocSection>

    </DocLayout>
  );
}
