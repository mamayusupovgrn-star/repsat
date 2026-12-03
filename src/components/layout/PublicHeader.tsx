import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import repsatMark from "../../assets/repsat-mark.svg";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";

export function PublicHeader() {
  return (
    <header className="lg-floating-header-wrap">
      <div className="lg-floating-header-pill">
        <nav
          aria-label="Primary"
          className="flex w-full items-center justify-between gap-2 px-3 py-2 md:px-5 md:py-2.5"
        >
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-[10px] py-1 no-underline transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px"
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

          <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
            <Link
              to="/about"
              className="lg-header-link inline-flex min-h-[44px] items-center whitespace-nowrap no-underline"
            >
              How It Works
            </Link>
            <a
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lg-header-link inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap no-underline"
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
      </div>
    </header>
  );
}
