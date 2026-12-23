import { memo, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { Link, useNavigate } from "react-router";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../../data/catalog";

const COLUMNS = 61;
// Each letter pixel is 3 by 3 squares
const LETTERS = [
  ["11111", "10000", "10000", "11111", "00001", "00001", "11111"],
  ["11111", "10001", "10001", "11111", "10001", "10001", "10001"],
  ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
];

/** Whether this square is part of the word SAT */
function isLit(index: number): boolean {
  const column = (index % COLUMNS) - 5;
  const row = Math.floor(index / COLUMNS);
  return column >= 0 && LETTERS[Math.floor(column / 18)]?.[Math.floor(row / 3)]?.[Math.floor((column % 18) / 3)] === "1";
}

interface Group { name: string; count: number; start: number; to: string }

const GROUPS: Group[] = [];
for (const section of ["rw", "math"]) {
  for (const topic of CATALOG_TOPICS.filter((t) => t.section === section)) {
    const last = GROUPS.at(-1);
    GROUPS.push({ name: topic.skill, count: topic.count, start: last ? last.start + last.count : 0, to: `/practice/topic/${topic.slug}` });
  }
}
GROUPS.push({ name: "Timed modules", count: TOTAL_QUESTION_COUNT - POOL_QUESTION_COUNT, start: POOL_QUESTION_COUNT, to: "/practice" });

// Over a thousand squares: drawn once, then only their classes change
const Squares = memo(function Squares({ wall }: { wall: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="l-wall" ref={wall} aria-hidden="true">
      {Array.from({ length: TOTAL_QUESTION_COUNT }, (_, i) => <i key={i} className={isLit(i) ? "on" : undefined} />)}
    </div>
  );
});

/** Every question in the bank as one square, together spelling SAT. Pointing at one lights up its whole skill. */
export function QuestionWall() {
  const wall = useRef<HTMLDivElement>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const navigate = useNavigate();

  // The word is lit from the start; below the fold it goes dark once, then lights up column by column when reached
  useEffect(() => {
    const el = wall.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    const lit = [...el.children].flatMap((square, i) => (square.className === "on" ? [{ square, column: i % COLUMNS }] : []));
    const light = (upTo: number) => lit.forEach(({ square, column }) => square.classList.toggle("on", column <= upTo));
    let timer = 0;
    light(-1);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let column = 0;
        timer = window.setInterval(() => {
          light(++column);
          if (column === COLUMNS) clearInterval(timer);
        }, 22);
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      light(COLUMNS);
    };
  }, []);

  useEffect(() => {
    if (!group) return;
    const squares = [...wall.current!.children].slice(group.start, group.start + group.count);
    squares.forEach((square) => square.classList.add("hot"));
    return () => squares.forEach((square) => square.classList.remove("hot"));
  }, [group]);

  const groupAt = (target: EventTarget) => {
    const index = [...wall.current!.children].indexOf(target as Element);
    return index < 0 ? undefined : GROUPS.find((g) => index < g.start + g.count);
  };
  const point = (event: PointerEvent) => {
    const found = groupAt(event.target);
    if (found) setGroup(found);
  };

  return (
    <section className="l-questions" id="questions">
      <div className="l-wrap">
        <div
          onPointerOver={point}
          onClick={(event) => {
            // With a finger the first tap only shows the skill; the link below opens it
            const found = groupAt(event.target);
            if (found && (event.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") navigate(found.to);
          }}
        >
          <Squares wall={wall} />
        </div>
        <div className="l-questions-foot">
          <h2>{`${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} questions.\nOne square each.`}</h2>
          <p className="l-wall-read">
            {group ? (
              <Link to={group.to}>{`${group.name}: ${group.count} questions`}</Link>
            ) : (
              "Pick a square to see its skill."
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
