import { Shuffle } from "lucide-react";
import { Link } from "react-router";
import { Liquid } from "../app/Liquid";
import type { SectionType } from "../../data/schemas/question-schema";
import { notDone, poolOf } from "../../progress/random-practice";

const SECTIONS: Array<[SectionType, string]> = [
  ["rw", "Reading and Writing"],
  ["math", "Math"],
];

/** Two piles of cards: random questions from every skill of a section. They fill as its questions are done. */
export function RandomPiles() {
  return (
    <div className="pr-piles">
      {SECTIONS.map(([section, name]) => {
        const all = poolOf(section).length;
        const left = notDone(section).length;
        const count = (left || all).toLocaleString("en-US");
        return (
          <Link key={section} to={`/practice/random/${section}`} className="a-last pr-pile" data-more="2">
            <span>
              <Liquid level={1 - left / all} />
              <span className="a-last-title">
                <Shuffle size={20} strokeWidth={2.2} aria-hidden="true" />
                Random
              </span>{" "}
              <strong>{name}</strong>{" "}
              <span className="a-sub">{left === all ? `${count} questions` : left > 0 ? `${count} not done yet` : `All ${count} done`}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
