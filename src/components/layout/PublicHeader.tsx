import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import repsatMark from "../../assets/repsat-mark.svg";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b lg-glass-chrome">
      <nav
        aria-label="Primary"
        className="mx-auto flex w-full max-w-[1040px] items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-[14px]"
      >
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[10px] py-1 no-underline transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px"
        >
          <img
            src={repsatMark}
            alt="RepSAT logo"
            width={32}
            height={32}
            className="block h-8 w-8 shrink-0"
          />
          <span className="text-[20px] font-bold leading-none text-[#0F172A]">
            {SITE_NAME}
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Link
            to="/about"
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-3.5 text-[15px] font-medium text-[#0F172A] no-underline transition-colors duration-180 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          >
            How It Works
          </Link>
          <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[15px] font-medium text-[#0F172A] no-underline transition-colors duration-180 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          >
            <span>Feedback</span>
            <ExternalLink
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
          </a>
        </div>
      </nav>
    </header>
  );
}
