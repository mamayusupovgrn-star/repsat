import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col lg-canvas">
      <PublicHeader />

      <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-4 py-12 md:px-6">
        <section className="max-w-[560px] rounded-[16px] lg-glass p-5 md:p-6 lg-reveal lg-stagger-0">
          <h1 className="text-[1.875rem] font-bold leading-[1.2] text-[#0F172A] md:text-[2.25rem]">
            Page Not Found
          </h1>
          <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[#0F172A]">
            The page you requested does not exist or may have been moved.
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] lg-btn-primary px-5 py-3 text-[16px] font-medium no-underline"
            >
              <span>Return to Home</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
