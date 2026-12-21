import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { usePageMeta } from "../components/app/usePageMeta";

export function NotFoundPage() {
  usePageMeta("Page not found");
  return (
    <div className="a-doc">
      <div>
        <section className="h-wrap d-missing">
          <h1 className="h-display d-title ui-reveal ui-stagger-0">
            Page Not Found
          </h1>
          <p className="h-lead ui-reveal ui-stagger-1">
            The page you requested does not exist or may have been moved.
          </p>
          <div className="ui-reveal ui-stagger-2">
            <Link to="/" className="h-btn ui-btn-primary">
              <span>Return to Home</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
