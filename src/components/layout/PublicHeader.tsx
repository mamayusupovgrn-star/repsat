import { Link, useLocation } from "react-router";
import { ArrowUpRight } from "lucide-react";
import repsatMark from "../../assets/repsat-mark.svg";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";

export function PublicHeader() {
  const { pathname } = useLocation();
  const modulesHref = pathname === "/" ? "#modules" : "/#modules";

  return (
    <header className="h-header">
      <Link to="/" className="h-wordmark" aria-label={`${SITE_NAME} home`}>
        <img
          src={repsatMark}
          alt=""
          width={28}
          height={28}
          className="block h-7 w-7 shrink-0"
        />
        <span>{SITE_NAME}</span>
      </Link>

      <nav aria-label="Primary" className="h-nav">
        <a href={modulesHref} className="h-nav-link h-nav-optional">
          Modules
        </a>
        <Link to="/about" className="h-nav-link">
          How It Works
        </Link>
        <a
          href={FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="h-nav-link"
        >
          <span>Feedback</span>
          <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
        </a>
      </nav>
    </header>
  );
}
