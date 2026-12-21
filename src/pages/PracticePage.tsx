import { useRunStarter } from "../components/app/useRunStarter";
import { ModulePicker } from "../components/home/ModulePicker";
import { TestBuilder } from "../components/home/TestBuilder";
import { TopicList } from "../components/home/TopicList";
import { MODULE_NUMBERS } from "../data/questions";
import { POOL_TOPICS } from "../data/pool";
import { usePageMeta } from "../components/app/usePageMeta";

const JUMPS = [
  { href: "#build", label: "Build a test", count: null },
  { href: "#modules", label: "Full modules", count: MODULE_NUMBERS.length * 2 },
  { href: "#topics", label: "By topic", count: POOL_TOPICS.length },
];

export function PracticePage() {
  usePageMeta("Practice", "Build a digital SAT practice test at one difficulty, take a full timed Reading and Writing or Math module, or drill one of 29 skills with original questions.");
  const { runs, start, resumeBanner, dialogs } = useRunStarter();

  return (
    <>
      {resumeBanner}
      <div className="a-page pr">
        <header className="pr-head">
          <h1 className="a-h1">Pick what to practise</h1>
          <p className="a-lede">Build a test at one difficulty, take a full module, or drill a single topic.</p>
        </header>

        <nav aria-label="Practice sections" className="pr-jump">
          {JUMPS.map(({ href, label, count }) => (
            <a key={href} href={href} className="pr-jump-link">
              {label}
              {count !== null && <span className="pr-jump-count">{count}</span>}
            </a>
          ))}
        </nav>

        <TestBuilder runs={runs} onStart={start} />
        <ModulePicker onStartModule={start} runs={runs} />
        <TopicList runs={runs} />
      </div>
      {dialogs}
    </>
  );
}
