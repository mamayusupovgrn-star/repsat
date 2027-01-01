import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useRunStarter } from "../components/app/useRunStarter";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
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
  usePageMeta(...PAGES["/practice"]);
  const { runs, start, resumeBanner, dialogs } = useRunStarter();
  const { hash } = useLocation();
  // A practice test in progress is what you came back for
  const [fallback] = useState(() => (currentPracticeTest() ? "#test" : "#skills"));
  // A topic's own address (#algebra) is a place in the skills
  const asked = POOL_TOPICS.some((topic) => topicLink(topic.domain) === `/practice${hash}`) ? "#skills" : hash;
  const named = TABS.findIndex((tab) => tab.hash === asked);
  const active = named >= 0 ? named : TABS.findIndex((tab) => tab.hash === fallback);
  const tab = TABS[active].hash;

  // The tabs stay on screen, so one can be pressed far down the page: the new tab then opens at its start
  const content = useRef<HTMLDivElement>(null);
  const shown = useRef(tab);
  useLayoutEffect(() => {
    if (shown.current === tab) return;
    shown.current = tab;
    if (content.current && content.current.getBoundingClientRect().top < 0) content.current.scrollIntoView({ behavior: "instant" });
  }, [tab]);

  return (
    <>
      <div className="a-page">
        <div className="a-scene">
          <h1 className="a-h1">Practice</h1>
          {resumeBanner}
        </div>

        {/* A row of its own, green too: inside the part above it would leave the screen with it */}
        <div className="pr-tabs a-scene">
          <div className="pr-seg-scroll">
            <nav aria-label="Ways to practice" className="pr-seg" style={{ "--n": TABS.length, "--s": active } as React.CSSProperties}>
              {TABS.map(({ hash: to, label }, i) => (
                <Link key={to} to={{ hash: to }} replace preventScrollReset className="pr-option" aria-current={i === active ? "true" : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div key={tab} ref={content} className="pr-tab a-wide">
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
