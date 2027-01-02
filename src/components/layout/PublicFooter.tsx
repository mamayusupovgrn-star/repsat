import { Link } from "react-router";
import { COMPLEMENT_STATEMENT, feedbackPath, TRADEMARK_DISCLAIMER } from "../../config/site";
import { useInstallPrompt } from "../../install";

/** Links and the legal lines, under every page */
export function PublicFooter() {
  const install = useInstallPrompt();
  return (
    <footer className="a-scene a-footer">
      <nav aria-label="Footer" className="a-footer-links">
        <Link to="/about">How it works</Link>
        <Link to="/daily">Daily question</Link>
        <Link to="/words/list">SAT words</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to={feedbackPath()}>Feedback</Link>
        {install && (
          <button type="button" onClick={install}>
            Install app
          </button>
        )}
      </nav>
      <p>{TRADEMARK_DISCLAIMER}</p>
      <p>{COMPLEMENT_STATEMENT}</p>
    </footer>
  );
}
