import { Check } from "lucide-react";
import { Liquid } from "../app/Liquid";

/** A mistake's last step: its three right answers fill, join and become one check. Plays only when fresh. */
export function Learned({ count, total, fresh }: { count: number; total: number; fresh: boolean }) {
  const title = count === 1 ? "Learned" : `${count} mistakes learned`;
  const right = count === 1 ? "Right three times." : "Right three times each.";
  const sum =
    total > count ? `That makes ${total} learned.` : count === 1 ? "This is your first one." : "These are your first ones.";
  return (
    <section className="a-learned" data-fresh={fresh} aria-label={title}>
      <span className="a-learned-mark" aria-hidden="true">
        {fresh &&
          [0, 1, 2].map((step) => (
            <i key={step}>
              <Liquid level={1} />
            </i>
          ))}
        <b>
          <Check className="a-draw" size={46} strokeWidth={2.5} />
        </b>
      </span>
      <p className="a-panel-title">{title}</p>
      <p>
        {right} {sum}
      </p>
    </section>
  );
}
