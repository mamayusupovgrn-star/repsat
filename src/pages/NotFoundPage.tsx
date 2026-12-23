import { Link } from "react-router";
import { usePageMeta } from "../components/app/usePageMeta";

export function NotFoundPage() {
  usePageMeta("Page not found");
  return (
    <div className="a-page a-doc">
      <header>
        <h1 className="a-h1">Page Not Found</h1>
        <p className="a-lede">The page you requested does not exist or may have been moved.</p>
      </header>
      <Link to="/" className="a-btn a-btn-primary">
        Return to Home
      </Link>
    </div>
  );
}
