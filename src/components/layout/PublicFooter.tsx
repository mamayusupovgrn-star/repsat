import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { COMPLEMENT_STATEMENT, FEEDBACK_FORM_URL, TRADEMARK_DISCLAIMER } from "../../config/site";

/** Links and the legal lines, under every app page */
export function PublicFooter() {
  return (
    <footer className="h-footer a-footer">
      <nav aria-label="Footer" className="h-footer-links">
        <Link to="/about">About</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer">
          <span>Report an issue / Give feedback</span>
          <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
        </a>
      </nav>

      <div className="h-footer-legal">
        <p>{TRADEMARK_DISCLAIMER}</p>
        <p>{COMPLEMENT_STATEMENT}</p>
      </div>
    </footer>
  );
}
