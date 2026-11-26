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
      <h2
        id="rehearse-heading"
        className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
      >
        What You&apos;ll Rehearse
      </h2>

      <div className="mt-5 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
        {REHEARSE_ITEMS.map(({ title, description, Icon }) => (
          <article
            key={title}
            className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4"
          >
            <Icon
              size={20}
              strokeWidth={2}
              className="text-[var(--color-brand-primary)]"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-[15px] font-bold leading-[1.3] text-[var(--color-brand-navy)]">
              {title}
            </h3>
            <p className="mt-1.5 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
              {description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
