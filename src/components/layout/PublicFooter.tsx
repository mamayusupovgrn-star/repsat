import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import { FEEDBACK_FORM_URL } from "../../config/site";
import { LegalDisclaimer } from "./LegalDisclaimer";

export function PublicFooter() {
  return (
    <footer className="w-full border-t lg-glass-chrome py-8">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-4 md:px-6">
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            to="/about"
            className="inline-flex min-h-[44px] items-center rounded-[8px] text-[14px] font-medium text-[#0F172A] no-underline transition-colors hover:text-[#2563EB] hover:underline"
          >
            About
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-[44px] items-center rounded-[8px] text-[14px] font-medium text-[#0F172A] no-underline transition-colors hover:text-[#2563EB] hover:underline"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="inline-flex min-h-[44px] items-center rounded-[8px] text-[14px] font-medium text-[#0F172A] no-underline transition-colors hover:text-[#2563EB] hover:underline"
          >
            Terms
          </Link>
          <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] text-[14px] font-medium text-[#0F172A] no-underline transition-colors hover:text-[#2563EB] hover:underline"
          >
            <span>Report an issue / Give feedback</span>
            <ExternalLink
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
          </a>
        </nav>

        <LegalDisclaimer variant="footer" />
      </div>
    </footer>
  );
}
