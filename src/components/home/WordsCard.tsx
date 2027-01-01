import type { CSSProperties } from "react";
import { Copy } from "lucide-react";
import { Link } from "react-router";
import { WORDS } from "../../data/words";
import { WORDS_A_DAY, wordsToday } from "../../progress/words";

/** The way to the word cards, with a bar that grows as words are learned */
export function WordsCard() {
  const { learned } = wordsToday(new Date());
  return (
    <Link to="/words" state={{ from: "/practice" }} className="pr-words">
      <span className="a-last-title">
        {/* Turned around, two cards instead of the sign for copying */}
        <Copy size={20} strokeWidth={2.2} style={{ transform: "scaleX(-1)" }} aria-hidden="true" />
        Words
      </span>{" "}
      <strong>Word cards</strong>{" "}
      <span className="a-sub a-num">
        {learned < WORDS.length && `${WORDS_A_DAY} a day, `}
        {`${learned} of ${WORDS.length} learned`}
      </span>
      <span className="a-bar" aria-hidden="true">
        <span style={{ "--pct": `${(learned / WORDS.length) * 100}%` } as CSSProperties} />
      </span>
    </Link>
  );
}
