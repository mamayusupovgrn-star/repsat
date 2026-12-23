import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useRunStarter } from "../components/app/useRunStarter";
import { usePageMeta } from "../components/app/usePageMeta";
import { ModulePicker } from "../components/home/ModulePicker";
import { PracticeTestCard } from "../components/home/PracticeTestCard";
import { TestBuilder } from "../components/home/TestBuilder";
import { TopicList } from "../components/home/TopicList";
import { POOL_TOPICS } from "../data/pool";
import { currentPracticeTest } from "../practice-test/store";
import { topicLink } from "../progress/stats";

const TABS = [
  { hash: "#skills", label: "Skills" },
  { hash: "#modules", label: "Modules" },
  { hash: "#test", label: "Full test" },
  { hash: "#build", label: "Build" },
];

/** Four ways to practice, one at a time. The address remembers which, so Back and shared links work. */
export function PracticePage() {
  usePageMeta("Practice", "Take a full adaptive digital SAT practice test with a score estimate, build a test at one difficulty, take a timed Reading and Writing or Math module, or drill one of 29 skills with original questions.");
  const { runs, start, resumeBanner, dialogs } = useRunStarter();
  const { hash } = useLocation();
  // A practice test in progress is what you came back for
  const [fallback] = useState(() => (currentPracticeTest() ? "#test" : "#skills"));
  // A topic's own address (#algebra) is a place in the skills
  const asked = POOL_TOPICS.some((topic) => topicLink(topic.domain) === `/practice${hash}`) ? "#skills" : hash;
  const named = TABS.findIndex((tab) => tab.hash === asked);
  const active = named >= 0 ? named : TABS.findIndex((tab) => tab.hash === fallback);
  const tab = TABS[active].hash;

  return (
    <>
      <div className="a-page">
        <h1 className="a-h1">Practice</h1>
        {resumeBanner}

        <nav aria-label="Ways to practice" className="pr-seg pr-tabs" style={{ "--n": TABS.length, "--s": active } as React.CSSProperties}>
          {TABS.map(({ hash: to, label }, i) => (
            <Link key={to} to={{ hash: to }} replace preventScrollReset className="pr-option" aria-current={i === active ? "true" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        <div key={tab} className="pr-tab">
          {tab === "#skills" && <TopicList runs={runs} />}
          {tab === "#modules" && <ModulePicker onStartModule={start} runs={runs} />}
          {tab === "#test" && <PracticeTestCard onStart={start} />}
          {tab === "#build" && <TestBuilder runs={runs} onStart={start} />}
        </div>
      </div>
      {dialogs}
    </>
  );
}
