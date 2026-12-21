import { useRunStarter } from "../components/app/useRunStarter";
import { ModulePicker } from "../components/home/ModulePicker";
import { PracticeTestCard } from "../components/home/PracticeTestCard";
import { TestBuilder } from "../components/home/TestBuilder";
import { TopicList } from "../components/home/TopicList";
import { MODULE_NUMBERS } from "../data/questions";
import { POOL_TOPICS } from "../data/pool";
import { usePageMeta } from "../components/app/usePageMeta";

const JUMPS = [
  { href: "#test", label: "Practice test", count: null },
  { href: "#build", label: "Build a test", count: null },
  { href: "#modules", label: "Full modules", count: MODULE_NUMBERS.length * 2 },
  { href: "#topics", label: "By topic", count: POOL_TOPICS.length },
];

export function PracticePage() {
  usePageMeta("Practice", "Take a full adaptive digital SAT practice test with a score estimate, build a test at one difficulty, take a timed Reading and Writing or Math module, or drill one of 29 skills with original questions.");
  const { runs, start, resumeBanner, dialogs } = useRunStarter();

  return (
    <>
      {resumeBanner}
      <div className="a-page pr">
        <header className="pr-head">
          <h1 className="a-h1">Pick what to practise</h1>
          <p className="a-lede">Take a full adaptive practice test, build a test at one difficulty, take a module, or drill a single topic.</p>
        </header>

        <nav aria-label="Practice sections" className="pr-jump">
          {JUMPS.map(({ href, label, count }) => (
            <a key={href} href={href} className="pr-jump-link">
              {label}
              {count !== null && <span className="pr-jump-count">{count}</span>}
            </a>
          ))}
        </nav>

        <PracticeTestCard onStart={start} />
        <TestBuilder runs={runs} onStart={start} />
        <ModulePicker onStartModule={start} runs={runs} />
        <TopicList runs={runs} />
      </div>
      {dialogs}
    </>
  );
}
