import { Link } from "react-router";
import { usePageMeta } from "../components/app/usePageMeta";
import { NOT_FOUND_TITLE } from "../config/pages";

export function NotFoundPage() {
  usePageMeta(NOT_FOUND_TITLE);
  return (
    <div className="a-page a-doc">
      <header className="a-scene">
        <h1 className="a-h1">Page Not Found</h1>
        <p className="a-lede">The page you requested does not exist or may have been moved.</p>
      </header>
      <Link to="/" className="a-btn a-btn-primary">
        Return to Home
      </Link>
    </div>
  );
}
