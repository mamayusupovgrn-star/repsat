import {
  Calculator,
  ClipboardCheck,
  Clock,
  Highlighter,
  Strikethrough,
  type LucideIcon,
} from "lucide-react";

interface RehearseItem {
  title: string;
  description: string;
  Icon: LucideIcon;
}

const REHEARSE_ITEMS: RehearseItem[] = [
  {
    title: "Module Timer",
    description: "Countdown clock with a hide toggle and a 5-minute alert.",
    Icon: Clock,
  },
  {
    title: "Highlights & Notes",
    description:
      "Mark Reading & Writing passages and attach short study notes.",
    Icon: Highlighter,
  },
  {
    title: "Cross-Out Mode",
    description: "Eliminate unlikely answer choices with single-step Undo.",
    Icon: Strikethrough,
  },
  {
    title: "Calculator & Formulas",
    description:
      "Floating scientific calculator paired with an SVG reference sheet.",
    Icon: Calculator,
  },
  {
    title: "Check Your Work",
    description:
      "Review answered, skipped, and flagged questions before submitting.",
    Icon: ClipboardCheck,
  },
];

export function RehearseStrip() {
  return (
    <section aria-labelledby="rehearse-heading">
      <h2 id="rehearse-heading" className="lg-section-h2">
        What You&apos;ll Rehearse
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {REHEARSE_ITEMS.map(({ title, description, Icon }, idx) => (
          <article
            key={title}
            className={`lg-card-rehearse p-4 md:p-[18px] lg-reveal lg-stagger-${Math.min(idx, 4)}`}
          >
            <span className="lg-icon-well-rehearse" aria-hidden="true">
              <Icon size={18} strokeWidth={2} />
            </span>
            <h3 className="mt-3.5 text-[15px] font-bold leading-[1.3] tracking-[-0.015em] text-[#0F172A]">
              {title}
            </h3>
            <p className="mt-1.5 text-[0.875rem] font-normal leading-[1.5] text-[#475569]">
              {description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
