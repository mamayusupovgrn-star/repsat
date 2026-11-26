import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";

export function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 md:px-6 md:py-12">
        <div className="max-w-[760px] space-y-8">
          <header>
            <h1 className="text-[1.875rem] font-bold leading-[1.2] text-[var(--color-brand-navy)] md:text-[2.25rem]">
              Terms of Use
            </h1>
          </header>

          <section
            aria-labelledby="independent-tool-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="independent-tool-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Independent Practice Tool
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT is an independent, free educational web application built
              to help students rehearse digital test mechanics. RepSAT is not
              affiliated with, endorsed by, or sponsored by the College Board,
              and it is designed to complement official Bluebook™ practice
              rather than replace it.
            </p>
          </section>

          <section
            aria-labelledby="no-score-claims-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="no-score-claims-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              No Official Score Claims
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              V1 practice modules are standalone, module-length practice runs —
              not full-length or adaptive Digital SAT exams. End-of-run
              summaries report raw practice accuracy (correct count and
              percentage) only. RepSAT does not calculate official 400–1600
              scaled SAT scores and makes no score predictions or guarantees.
            </p>
          </section>

          <section
            aria-labelledby="original-content-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="original-content-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Original Content
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              All passages, questions, explanations, SVG diagrams, reference
              graphics, and user interface code in RepSAT are original works
              created for this application. Official College Board test
              questions and Bluebook™ screenshots are not included or
              reproduced.
            </p>
          </section>

          <section
            aria-labelledby="appropriate-use-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="appropriate-use-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Appropriate Use &amp; Limitations
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT is provided free of charge for personal, non-commercial
              study on an &ldquo;as-is&rdquo; basis without warranties of
              uninterrupted availability or error-free operation. Because run
              data resides locally in your browser storage, clearing browser
              data or switching devices may erase saved progress.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
