import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";

export function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 md:px-6 md:py-12">
        <div className="max-w-[760px] space-y-8">
          <header>
            <h1 className="text-[1.875rem] font-bold leading-[1.2] text-[var(--color-brand-navy)] md:text-[2.25rem]">
              Privacy Note
            </h1>
          </header>

          <section
            aria-labelledby="no-account-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="no-account-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              No Account Required
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT does not require registration or sign-in. You are never
              asked for your name, email address, phone number, or password to
              practice.
            </p>
          </section>

          <section
            aria-labelledby="local-storage-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="local-storage-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Browser-Local Storage
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Your in-progress practice run state (answers, flags, cross-outs,
              highlights, notes, and timer deadline) and up to your 10 most
              recent completed runs are stored locally in your browser&apos;s{" "}
              <code className="rounded bg-[var(--color-brand-soft)] px-1.5 py-0.5 text-[0.9em] text-[var(--color-brand-navy)]">
                localStorage
              </code>{" "}
              on this device only. RepSAT has no user database and does not sync
              practice data across devices. Clearing your browser site data or
              using the in-app Clear History action deletes saved runs from your
              device.
            </p>
          </section>

          <section
            aria-labelledby="analytics-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="analytics-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              Analytics
            </h2>
            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              RepSAT does not run undisclosed analytics scripts, behavioral
              profiling, or third-party advertising trackers inside the
              application. All fonts and math-rendering assets are bundled
              directly with the application rather than fetched from external
              font or script CDNs.
            </p>
          </section>

          <section
            aria-labelledby="external-services-heading"
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6"
          >
            <h2
              id="external-services-heading"
              className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
            >
              External Services
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              <li>
                <strong>Netlify Hosting:</strong> RepSAT is hosted on Netlify.
                When your browser loads pages or static assets, Netlify
                processes standard HTTP web requests (such as IP address and
                request metadata) as part of delivering the site.
              </li>
              <li>
                <strong>Google Form Feedback:</strong> Clicking{" "}
                <em>&ldquo;Feedback&rdquo;</em> or{" "}
                <em>&ldquo;Report an issue / Give feedback&rdquo;</em> opens an
                external Google Form in a new tab. Submitting feedback is
                optional, and any information you enter there is handled under
                Google&apos;s privacy policy.
              </li>
            </ul>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
