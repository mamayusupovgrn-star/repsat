import { Link } from "react-router";
import { COMPLEMENT_STATEMENT, feedbackPath, TRADEMARK_DISCLAIMER } from "../../config/site";

/** Links and the legal lines, under every app page */
export function PublicFooter() {
  return (
    <footer className="h-footer a-footer">
      <nav aria-label="Footer" className="h-footer-links">
        <Link to="/about">About</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to={feedbackPath()}>Report an issue / Give feedback</Link>
      </nav>

      <div className="h-footer-legal">
        <p>{TRADEMARK_DISCLAIMER}</p>
        <p>{COMPLEMENT_STATEMENT}</p>
      </div>
    </footer>
  );
}
