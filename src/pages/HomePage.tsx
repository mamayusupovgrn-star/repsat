import { Link } from "react-router";
import { ArrowRight, Monitor } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader";
import { PublicFooter } from "../components/layout/PublicFooter";
import { ModulePicker } from "../components/home/ModulePicker";
import { RehearseStrip } from "../components/home/RehearseStrip";

export function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1040px] flex-1 space-y-12 px-4 py-8 md:space-y-14 md:px-6 md:py-12">
        {/* Hero Section */}
        <section aria-labelledby="hero-heading">
          <h1
            id="hero-heading"
            className="text-[1.875rem] font-bold leading-[1.15] text-[var(--color-brand-navy)] md:text-[2.5rem]"
          >
            One More Run.
          </h1>

          <p className="mt-4 max-w-[680px] text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)] md:text-[1.125rem]">
            Rehearse the Digital SAT testing experience — timing, navigation,
            and tools — so the interface feels familiar before test day.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/run/intro"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-3 text-[16px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              <span>Start Intro Run — 4 Questions</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>

            <a
              href="#modules"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              Explore Full Modules
            </a>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)] sm:items-center">
            <Monitor
              size={16}
              strokeWidth={2}
              className="mt-0.5 shrink-0 text-[var(--color-brand-primary)] sm:mt-0"
              aria-hidden="true"
            />
            <span>
              Recommended on desktop or tablet for the most realistic
              split-screen rehearsal.
            </span>
          </p>
        </section>

        <ModulePicker />

        <RehearseStrip />
      </main>

      <PublicFooter />
    </div>
  );
}
