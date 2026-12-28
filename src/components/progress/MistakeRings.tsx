import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, RotateCcw } from "lucide-react";
import { findPoolTopic, skillOf } from "../../data/pool";
import { loadQuestions } from "../../data/question-store";
import { findQuestion } from "../../data/questions";
import { dayLabel } from "../../progress/dates";
import { mistakeProgress } from "../../progress/mistakes";
import { canMove } from "../app/can-move";
import { snippet } from "../practice/snippet";
import { Medal } from "../summary/Medal";

/** Fewer learned mistakes than this get closed rings, but no medal */
const MEDAL_FROM = 10;
/** The rings are closed by then, and turn into the medal */
const CLOSED_MS = 1950;
const RADII = [106, 80, 54];

type Progress = ReturnType<typeof mistakeProgress>;

/** How many were learned when the medal was last won. Only this device needs it, so the movement plays once. */
const WON_KEY = "repsat:v1:all-learned";
function wonAt(): number {
  try {
    return Number(localStorage.getItem(WON_KEY));
  } catch {
    return 0;
  }
}

function Rings({ parts, away }: { parts: number[]; away?: boolean }) {
  return (
    <svg className="a-rings" data-away={away} viewBox="0 0 240 240" aria-hidden="true">
      {RADII.map((r, i) => (
        <g key={r}>
          <circle cx="120" cy="120" r={r} />
          {parts[i] > 0 && <circle cx="120" cy="120" r={r} pathLength={1} style={{ "--part": parts[i] } as CSSProperties} />}
        </g>
      ))}
    </svg>
  );
}

/** The last mistake learned; before the first one, the one closest to it */
function LastLearned({ card }: { card: NonNullable<Progress["card"]> }) {
  const { id, domain, learnedOn, right, more } = card;
  const [question, setQuestion] = useState(() => findQuestion(id));

  // The page doesn't wait for its text. Offline the card names its skill alone.
  useEffect(() => {
    let left = false;
    loadQuestions([id])?.then(
      () => !left && setQuestion(findQuestion(id)),
      () => {},
    );
    return () => {
      left = true;
    };
  }, [id]);

  const Icon = learnedOn ? CircleCheck : RotateCcw;
  return (
    <div className="a-last" data-more={Math.min(2, more)}>
      <div>
        <p className="a-last-title">
          <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
          {learnedOn ? `Learned ${dayLabel(learnedOn)}` : "Closest to learned"}
        </p>
        <p className="a-last-text">{question && snippet(question, 130)}</p>
        <p className="a-sub">
          {findPoolTopic(skillOf(id) ?? "")?.skill ?? domain}
          {!learnedOn && ` · Right ${right === 1 ? "once" : "twice"}`}
        </p>
      </div>
    </div>
  );
}

/** Every mistake so far as three rings that close as they are learned. When all are, the rings turn into a medal. */
export function MistakeRings() {
  const [{ total, once, twice, learned, card }] = useState(mistakeProgress);
  const won = learned === total && learned >= MEDAL_FROM;
  const [fresh] = useState(() => won && canMove() && wonAt() !== learned);
  const [medal, setMedal] = useState(won && !fresh);
  const row = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(typeof IntersectionObserver === "undefined");

  // The rings are far down the page, so they fill once they are on the screen
  useEffect(() => {
    if (seen || !row.current) return;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.4 });
    watch.observe(row.current);
    return () => watch.disconnect();
  }, [seen]);

  useEffect(() => {
    if (!won || !seen) return;
    try {
      localStorage.setItem(WON_KEY, String(learned));
    } catch {
      // storage blocked: the medal is won again on the next visit
    }
    if (!fresh) return;
    const timer = window.setTimeout(() => setMedal(true), CLOSED_MS);
    return () => window.clearTimeout(timer);
  }, [won, seen, fresh, learned]);

  if (total === 0) return null;
  const parts = [once, twice, learned].map((count) => count / total);

  return (
    <section className="a-card" aria-labelledby="mistake-rings">
      <div className="a-card-head">
        <h2 id="mistake-rings" className="a-h2">
          Mistakes
        </h2>
        <Link to="/mistakes" className="a-link">
          Open Mistakes
        </Link>
      </div>
      {!won && <p className="a-sub">{learned === total ? "All learned so far" : `${total} ${total === 1 ? "mistake" : "mistakes"} so far`}</p>}
      <div ref={row} className="a-ring-row" data-seen={seen}>
        {won ? (
          <div className="a-ring-won" data-fresh={fresh} data-medal={medal}>
            <div>
              {fresh && <Rings parts={parts} away={medal} />}
              {medal && <Medal face={String(learned)} perfect arrive={fresh} />}
            </div>
            <p className="a-panel-title">Every mistake learned</p>
            <p className="a-sub">
              {learned} mistakes. The last one on {dayLabel(card!.learnedOn!)}.
            </p>
          </div>
        ) : (
          <div className="a-ring-counts">
            <Rings parts={parts} />
            <ul>
              {[
                [once, "right at least once"],
                [twice, "right twice"],
                [learned, "learned"],
              ].map(([count, name]) => (
                <li key={name}>
                  <b>{count}</b>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {card ? <LastLearned card={card} /> : <p className="a-sub">Get a mistake right three times and it's learned.</p>}
      </div>
    </section>
  );
}
