import type { ReactNode } from "react";
import { Clock, ListOrdered, LogOut, PencilRuler, type LucideIcon } from "lucide-react";
import { BrandMark } from "../app/BrandMark";
import type { SectionType } from "../../data/schemas/question-schema";
import { ToolButton } from "./ToolButton";
import { TestTitle } from "./TestTitle";

/** The page's heading: focus goes to it when one screen takes the place of another */
export const SCREEN_HEADING_ID = "pt-heading";

const TOOLS: Record<SectionType, string> = {
  rw: "Highlights, Mark for Review and Cross-Out Mode.",
  math: "Calculator, Reference Sheet, Mark for Review and Cross-Out Mode.",
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const minutes = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;

function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 id={SCREEN_HEADING_ID} tabIndex={-1}>
      {children}
    </h1>
  );
}

const Exit = ({ onExit }: { onExit: () => void }) => <ToolButton icon={LogOut} word="Exit" onClick={onExit} />;

function Fact({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <li>
      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </li>
  );
}

/** Before a module: what is in it and how long it takes, between the bars of the test itself */
export function ModuleStart({
  title,
  section,
  questions,
  minutesAllowed,
  resuming = false,
  lost = false,
  minutesLeft = null,
  action,
  aside,
  notice,
  children,
  onStart,
  onExit,
}: {
  title: string;
  section: SectionType;
  questions: number;
  /** null when the test is untimed */
  minutesAllowed: number | null;
  /** The module was started and left */
  resuming?: boolean;
  /** The module was left until its clock ran out, and starts again */
  lost?: boolean;
  /** Of a timed module that was started: its clock never stops */
  minutesLeft?: number | null;
  /** The button that starts the clock */
  action: string;
  /** The quiet button in the other corner */
  aside?: ReactNode;
  notice?: ReactNode;
  /** Under the facts: what can still be chosen */
  children?: ReactNode;
  onStart: () => void;
  onExit: () => void;
}) {
  const timed = minutesAllowed !== null;
  let time = "No time limit";
  if (minutesLeft !== null) time = minutesLeft > 0 ? `About ${minutes(minutesLeft)} left` : "Time is up";
  else if (timed) time = minutes(minutesAllowed);

  let note = "Take as long as you need.";
  if (lost) note = "Time ran out while you were away, so this module wasn't counted. The clock starts again when you press Start.";
  else if (minutesLeft === 0) note = "Time ran out while you were away. Your answers are saved and count.";
  else if (resuming) note = timed ? "The clock kept running while you were away." : "Your answers are where you left them.";
  else if (timed) note = "The clock starts when you press Start.";

  return (
    <div className="app a-test">
      <header className="a-test-top">
        <div className="a-test-name">
          <p>
            <TestTitle title={title} />
          </p>
        </div>
        <div className="a-test-tools">
          <Exit onExit={onExit} />
        </div>
      </header>
      {notice}
      <main id="main" className="t-start">
        <div>
          <Heading>{resuming ? "Welcome back" : "Ready to start?"}</Heading>
          <p>{note}</p>
          <ul>
            <Fact icon={ListOrdered} title={`${questions} questions`}>
              Go back to any of them before the module ends.
            </Fact>
            <Fact icon={Clock} title={time}>
              {timed ? "The module hands itself in when the time runs out." : "You hand the module in yourself."}
            </Fact>
            <Fact icon={PencilRuler} title="Your tools">
              {TOOLS[section]}
            </Fact>
          </ul>
          {children}
        </div>
      </main>
      <footer className="a-test-foot">
        {aside || <span />}
        <div className="a-test-actions">
          <button type="button" className="a-test-btn a-test-btn-main" onClick={onStart}>
            {action}
          </button>
        </div>
      </footer>
    </div>
  );
}

/** After Module 1 of a section */
export function ModuleOver({
  questions,
  minutesAllowed,
  onStart,
  onDiscard,
  onExit,
}: {
  questions: number;
  minutesAllowed: number | null;
  onStart: () => void;
  onDiscard: () => void;
  onExit: () => void;
}) {
  return (
    <div className="app a-test t-over">
      <header>
        <BrandMark size={26} />
        <Exit onExit={onExit} />
      </header>
      <main id="main">
        <div>
          <Heading>Module 1 is over</Heading>
          <p>Your answers are saved. Module 2 was chosen from how you did, like on the real test.</p>
          <p>
            {minutesAllowed === null
              ? `Next: ${questions} questions, with no time limit.`
              : `Next: ${questions} questions in ${minutes(minutesAllowed)}. The clock starts when you press Start.`}
          </p>
          <button type="button" className="a-test-btn a-test-btn-main" onClick={onStart}>
            Start Module 2
          </button>
        </div>
        <button type="button" className="t-quiet" onClick={onDiscard}>
          Discard test
        </button>
      </main>
    </div>
  );
}

const BREAK_RULES = [
  ["Your answers are saved", "You can step away. Nothing gets lost."],
  ["Leave your notes closed", "Treat it like test day and don't look anything up."],
  ["Drink, eat, stretch", "Then come back a minute early."],
];

/** The ten minutes between the sections: dark and quiet, with the time left */
export function BreakScreen({
  secondsLeft,
  nextSection,
  onStart,
  onExit,
}: {
  secondsLeft: number;
  nextSection: string;
  onStart: () => void;
  onExit: () => void;
}) {
  return (
    <div className="app a-test t-break">
      <header>
        <BrandMark size={26} />
        <Exit onExit={onExit} />
      </header>
      <main id="main">
        <div className="t-break-clock">
          <p>Break time left</p>
          <p role="timer" aria-live="off">
            {clock(secondsLeft)}
          </p>
          <button type="button" className="a-test-btn" onClick={onStart}>
            Start {nextSection} now
          </button>
        </div>
        <div>
          <Heading>Take a break</Heading>
          <ul>
            {BREAK_RULES.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
