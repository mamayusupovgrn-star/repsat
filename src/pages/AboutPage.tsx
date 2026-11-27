import { Link } from "react-router";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { LegalDisclaimer } from "../components/layout/LegalDisclaimer";
import { FEEDBACK_FORM_URL, SECONDARY_PHRASE } from "../config/site";

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 md:px-6 md:py-12">
        <div className="max-w-[760px] space-y-8">
          <header>
            <h1 className="text-[1.875rem] font-bold leading-[1.2] text-[var(--color-brand-navy)] md:text-[2.25rem]">
              About RepSAT &amp; How It Works
            </h1>
          </header>

          <section
            aria-labelledby="why-repsat-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="why-repsat-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Why RepSAT Exists
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              In RepSAT, <strong>&ldquo;Rep&rdquo;</strong> stands for{" "}
              <em>repetition</em> — getting your reps in through repeated
              practice until the digital testing environment feels natural. Most
              SAT preparation focuses on content knowledge and question volume.
              RepSAT focuses specifically on the mechanics of taking a digital
              exam — timing, split-screen reading, navigation, and built-in
              tools — so interface friction disappears on test day.
            </p>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT is an independent, free practice tool designed to
              complement official Bluebook™ practice, not replace it.
            </p>
          </section>

          <section
            aria-labelledby="how-to-start-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="how-to-start-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              How to Start
            </h2>
            <ol className="mt-3 list-decimal space-y-3 pl-5 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              <li>
                Take the 4-question untimed Intro Mini-Run to orient yourself
                with split-screen passages, highlighting, Cross-Out Mode, the
                scientific calculator, and Grid-In entry.
              </li>
              <li>
                Run a timed or untimed module-length practice session — Reading
                &amp; Writing (27 questions, 32:00) or Math (22 questions,
                35:00).
              </li>
              <li>
                Review your answers and concise explanations on the end-of-run
                summary, then &ldquo;{SECONDARY_PHRASE}&rdquo; until every tool
                feels automatic.
              </li>
            </ol>
          </section>

          <section
            aria-labelledby="v1-includes-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="v1-includes-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              What V1 Includes
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              <li>
                100% free public browser access with no accounts, sign-up walls,
                ads, or subscriptions.
              </li>
              <li>
                Module-length practice runs: a 4-question untimed Intro
                Mini-Run, one original 27-question Reading &amp; Writing module,
                and one original 22-question Math module (Timed or Untimed).
              </li>
              <li>
                Built-in exam workflow tools: hideable countdown timer with a
                5-minute alert, resizable split-screen workspace, R&amp;W
                highlights and notes, Cross-Out Mode with Undo, Mark for Review,
                an open-source scientific calculator, a floating SVG reference
                sheet, diagram zoom, Grid-In validation, and Check Your Work.
              </li>
              <li>
                Raw practice accuracy and question-by-question review only — no
                official scaled 400–1600 SAT score predictions.
              </li>
            </ul>
          </section>

          <section
            aria-labelledby="open-source-notices-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="open-source-notices-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Open-Source Notices
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT runs 100% client-side in your browser using open-source
              libraries and self-hosted fonts:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[1rem] leading-[1.6] text-[var(--color-text-primary)]">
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
                <code className="rounded bg-[var(--color-brand-soft)] px-1.5 py-0.5 text-[0.9em] text-[var(--color-brand-navy)]">
                  decimal.js
                </code>{" "}
                (MIT) and CSparse sparse-matrix routines (LGPL-2.1+), powering
                the scientific calculator.
              </li>
              <li>
                <strong>Lucide React</strong> (1.75.0, ISC) for interface icons.
              </li>
              <li>
                <strong>Fontsource Roboto, Noto Serif, and STIX Two Text</strong>{" "}
                (5.3.0, SIL Open Font License 1.1) for offline typography.
              </li>
            </ul>
            <p className="mt-3 text-[0.9375rem] leading-[1.55] text-[var(--color-text-secondary)]">
              Full pinned package versions and license attributions are recorded
              in{" "}
              <code className="rounded bg-[var(--color-brand-soft)] px-1.5 py-0.5 text-[0.9em] text-[var(--color-brand-navy)]">
                THIRD_PARTY_NOTICES.txt
              </code>
              .
            </p>
          </section>

          <LegalDisclaimer variant="inline" />

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              to="/run/intro"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-3 text-[16px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              <span>Start Intro Run — 4 Questions</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>

            <a
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              <span>Report an issue / Give feedback</span>
              <ExternalLink
                size={16}
                strokeWidth={2}
                className="shrink-0 text-[var(--color-brand-primary)]"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
