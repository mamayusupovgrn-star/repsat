import { Copy } from "lucide-react";
import { Link } from "react-router";
import { WORDS } from "../../data/words";
import { WORDS_A_DAY, wordsToday } from "../../progress/words";
import { Liquid } from "../app/Liquid";

/** The way to the word cards. It fills as words are learned. */
export function WordsCard() {
  const { learned } = wordsToday(new Date());
  return (
    <Link to="/words" state={{ from: "/practice" }} className="pr-words">
      <Liquid level={learned / WORDS.length} />
      <span>
        <span className="a-last-title">
          {/* Turned around, two cards instead of the sign for copying */}
          <Copy size={20} strokeWidth={2.2} style={{ transform: "scaleX(-1)" }} aria-hidden="true" />
          Words
        </span>{" "}
        <strong>Word cards</strong>{" "}
        {learned < WORDS.length && <span className="a-sub">{WORDS_A_DAY} a day</span>}
      </span>{" "}
      <span className="pr-words-count">
        <strong className="a-num">{learned}</strong> <span className="a-sub">{`of ${WORDS.length} learned`}</span>
      </span>
    </Link>
  );
}
