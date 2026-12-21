import { DocLayout, DocSection } from "../components/layout/DocLayout";
import { usePageMeta } from "../components/app/usePageMeta";
import { MAX_SAVED_RUNS } from "../storage/storage-schema";

export function PrivacyPage() {
  usePageMeta("Privacy", "Repset keeps your practice in your own browser. No account, no ads, no tracking of your answers.");
  return (
    <DocLayout
      title="Privacy Note"
      lead="No account, no user database. Your practice stays in this browser."
    >
      <DocSection id="no-account-heading" heading="No Account Required">
        <p>
          Repset does not require registration or sign-in. You are never asked
          for your name, email address, phone number or password to practice.
        </p>
      </DocSection>

      <DocSection id="local-storage-heading" heading="Browser-Local Storage">
        <p>
          Your in-progress practice test (answers, flags, cross-outs, highlights,
          notes and timer deadline) and up to your {MAX_SAVED_RUNS} most recent completed
          tests are stored in your browser&apos;s <code>localStorage</code> on
          this device only. Repset has no user database and does not sync
          practice data across devices. Clearing your browser site data, or
          using the in-app Clear History action, deletes saved tests from your
          device.
        </p>
      </DocSection>

      <DocSection id="analytics-heading" heading="Analytics">
        <p>
          Repset does not run undisclosed analytics scripts, behavioral
          profiling or third-party advertising trackers inside the application.
          All fonts and math-rendering assets are bundled with the application
          rather than fetched from external font or script CDNs.
        </p>
      </DocSection>

      <DocSection id="external-services-heading" heading="External Services">
        <ul>
          <li>
            <strong>Netlify Hosting:</strong> Repset is hosted on Netlify. When
            your browser loads pages or static assets, Netlify processes
            standard HTTP web requests (such as IP address and request
            metadata) as part of delivering the site.
          </li>
          <li>
            <strong>Google Form Feedback:</strong> Clicking{" "}
            <em>&ldquo;Feedback&rdquo;</em> or{" "}
            <em>&ldquo;Report an issue / Give feedback&rdquo;</em> opens an
            external Google Form in a new tab. Submitting feedback is optional,
            and any information you enter there is handled under Google&apos;s
            privacy policy.
          </li>
        </ul>
      </DocSection>
    </DocLayout>
  );
}
