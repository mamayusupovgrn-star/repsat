import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import { FEEDBACK_FORM_URL } from "../../config/site";
import { LegalDisclaimer } from "./LegalDisclaimer";

export function PublicFooter() {
  return (
    <footer className="w-full border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] py-8">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-4 md:px-6">
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            to="/about"
            className="inline-flex min-h-[44px] items-center rounded-[6px] text-[14px] font-medium text-[var(--color-brand-navy)] no-underline hover:text-[var(--color-brand-primary)] hover:underline"
          >
            About
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-[44px] items-center rounded-[6px] text-[14px] font-medium text-[var(--color-brand-navy)] no-underline hover:text-[var(--color-brand-primary)] hover:underline"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="inline-flex min-h-[44px] items-center rounded-[6px] text-[14px] font-medium text-[var(--color-brand-navy)] no-underline hover:text-[var(--color-brand-primary)] hover:underline"
          >
            Terms
          </Link>
          <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] text-[14px] font-medium text-[var(--color-brand-navy)] no-underline hover:text-[var(--color-brand-primary)] hover:underline"
          >
            <span>Report an issue / Give feedback</span>
            <ExternalLink
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[var(--color-brand-primary)]"
              aria-hidden="true"
            />
          </a>
        </nav>

        <LegalDisclaimer variant="footer" />
      </div>
    </footer>
  );
}
