import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import repsatMark from "../../assets/repsat-mark.svg";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";

export function PublicHeader() {
  return (
    <header className="w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
      <nav
        aria-label="Primary"
        className="mx-auto flex w-full max-w-[1040px] items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-[14px]"
      >
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[6px] py-1 no-underline"
        >
          <img
            src={repsatMark}
            alt="RepSAT logo"
            width={32}
            height={32}
            className="block h-8 w-8 shrink-0"
          />
          <span className="text-[20px] font-bold leading-none text-[var(--color-brand-navy)]">
            {SITE_NAME}
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-5">
          <Link
            to="/about"
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand-primary)]"
          >
            How It Works
          </Link>
          <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2.5 text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand-primary)]"
          >
            <span>Feedback</span>
            <ExternalLink
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[var(--color-brand-primary)]"
              aria-hidden="true"
            />
          </a>
        </div>
      </nav>
    </header>
  );
}
