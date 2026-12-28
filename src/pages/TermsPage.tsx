import { DocLayout, DocSection } from "../components/layout/DocLayout";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { SYNC_CONFIGURED } from "../sync/config";

export function TermsPage() {
  usePageMeta(...PAGES["/terms"]);
  return (
    <DocLayout
      title="Terms of Use"
      lead="Free for personal study, provided as it is, and independent of the College Board."
    >
      <DocSection id="independent-tool-heading" heading="Independent Practice Tool">
        <p>
          Repset is an independent, free educational web application built to
          help students rehearse digital test mechanics. Repset is not
          affiliated with, endorsed by, or sponsored by the College Board, and
          it is designed to complement official Bluebook™ practice rather than
          replace it.
        </p>
      </DocSection>

      <DocSection id="no-score-claims-heading" heading="No Official Score Claims">
        <p>
          Repset shows estimated SAT scores: a section score after a full
          module, a score after a full practice test, and your total on the Progress page. They come from how many
          questions you got right and are not official scores. The College
          Board does not check or approve them, your real score can be higher or
          lower, and Repset makes no guarantee about it.
        </p>
      </DocSection>

      <DocSection id="original-content-heading" heading="Original Content">
        <p>
          All passages, questions, explanations, SVG diagrams, reference
          graphics and user interface code in Repset are original works created
          for this application. Official College Board test questions and
          Bluebook™ screenshots are not included or reproduced.
        </p>
      </DocSection>

      <DocSection
        id="appropriate-use-heading"
        heading={<>Appropriate Use &amp; Limitations</>}
      >
        <p>
          Repset is provided free of charge for personal, non-commercial study
          on an &ldquo;as-is&rdquo; basis, without warranties of uninterrupted
          availability or error-free operation.{" "}
          {SYNC_CONFIGURED
            ? "Unless you are signed in, practice data lives only in your browser storage, so clearing browser data or switching devices may erase saved progress."
            : "Because practice data lives in your browser storage, clearing browser data or switching devices may erase saved progress."}
        </p>
      </DocSection>

      {SYNC_CONFIGURED && (
        <DocSection id="accounts-heading" heading="Accounts">
          <p>
            An account is optional and only keeps your progress on every device you use. Accounts are for students aged 13 and
            over. You can delete your account at any time from the Account page.
          </p>
        </DocSection>
      )}
    </DocLayout>
  );
}
