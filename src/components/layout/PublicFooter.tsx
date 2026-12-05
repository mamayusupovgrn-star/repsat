import { Link } from "react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  COMPLEMENT_STATEMENT,
  FEEDBACK_FORM_URL,
  SECONDARY_PHRASE,
  SITE_NAME,
  TRADEMARK_DISCLAIMER,
} from "../../config/site";

export interface PublicFooterProps {
  /** "home" closes the homepage with a full-screen invitation; "compact" is for inner pages. */
  variant?: "home" | "compact";
}

export function PublicFooter({ variant = "compact" }: PublicFooterProps) {
  const isHome = variant === "home";

  return (
    <footer className="h-footer" data-variant={variant}>
      <div className="h-grid h-wrap h-footer-top">
        {isHome && (
          <div className="h-footer-invite" data-reveal>
            <p className="h-display">{SECONDARY_PHRASE}</p>
            <a href="#modules" className="h-btn h-footer-cta">
              <span>Choose a run</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        )}

        <nav aria-label="Footer" className="h-footer-links">
          <Link to="/about">About</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer">
            <span>Report an issue / Give feedback</span>
            <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
          </a>
        </nav>
      </div>

      <div className="h-wrap h-footer-legal">
        <p>{TRADEMARK_DISCLAIMER}</p>
        <p>{COMPLEMENT_STATEMENT}</p>
      </div>

      <p className="h-display h-footer-name" aria-hidden="true" data-text={SITE_NAME}>
        {SITE_NAME}
      </p>
    </footer>
  );
}
