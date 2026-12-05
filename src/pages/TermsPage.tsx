import { DocLayout, DocSection } from "../components/layout/DocLayout";

export function TermsPage() {
  return (
    <DocLayout
      title="Terms of Use"
      lead="Free for personal study, provided as it is, and independent of the College Board."
    >
      <DocSection id="independent-tool-heading" heading="Independent Practice Tool">
        <p>
          RepSAT is an independent, free educational web application built to
          help students rehearse digital test mechanics. RepSAT is not
          affiliated with, endorsed by, or sponsored by the College Board, and
          it is designed to complement official Bluebook™ practice rather than
          replace it.
        </p>
      </DocSection>

      <DocSection id="no-score-claims-heading" heading="No Official Score Claims">
        <p>
          V1 practice modules are standalone, module-length practice runs, not
          full-length or adaptive Digital SAT exams. End-of-run summaries
          report raw practice accuracy (correct count and percentage) only.
          RepSAT does not calculate official 400–1600 scaled SAT scores and
          makes no score predictions or guarantees.
        </p>
      </DocSection>

      <DocSection id="original-content-heading" heading="Original Content">
        <p>
          All passages, questions, explanations, SVG diagrams, reference
          graphics and user interface code in RepSAT are original works created
          for this application. Official College Board test questions and
          Bluebook™ screenshots are not included or reproduced.
        </p>
      </DocSection>

      <DocSection
        id="appropriate-use-heading"
        heading={<>Appropriate Use &amp; Limitations</>}
      >
        <p>
          RepSAT is provided free of charge for personal, non-commercial study
          on an &ldquo;as-is&rdquo; basis, without warranties of uninterrupted
          availability or error-free operation. Because run data lives in your
          browser storage, clearing browser data or switching devices may erase
          saved progress.
        </p>
      </DocSection>
    </DocLayout>
  );
}
