import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BookOpen, Calculator, ChevronDown, ChevronUp, Highlighter, LogOut, X, type LucideIcon } from "lucide-react";
import { QuestionNavigator, type QuestionNavigatorItem } from "../exam/QuestionNavigator";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function Tool({ icon: Icon, label, ...button }: { icon: LucideIcon; label: string; "aria-pressed"?: boolean; "aria-label"?: string; onClick: () => void }) {
  // The word under the icon is hidden on phones, so the button carries its own name
  return (
    <button type="button" className="a-test-tool" aria-label={label} title={label} {...button}>
      <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export interface TestFrameProps {
  title: string;
  section: "rw" | "math";
  /** A one-question set, such as the daily question: nothing to move between */
  single: boolean;
  seconds: number;
  /** Left of the footer: the topic and the difficulty */
  about: string;
  index: number;
  items: QuestionNavigatorItem[];
  finishLabel: string;
  pillRef: RefObject<HTMLButtonElement | null>;
  calculatorOpen: boolean;
  referenceOpen: boolean;
  /** Highlighting is on; undefined when there is no passage */
  highlighting?: boolean;
  onToggleHighlighting: () => void;
  onToggleCalculator: () => void;
  onToggleReference: () => void;
  onSelect: (index: number) => void;
  onFinish: () => void;
  onExit: () => void;
  /** Check, Back and Next */
  actions: ReactNode;
  children: ReactNode;
}

/** The digital test's layout around a practice question: tools above, the question number and moves below */
export function TestFrame({
  title,
  section,
  single,
  seconds,
  about,
  index,
  items,
  finishLabel,
  pillRef,
  calculatorOpen,
  referenceOpen,
  highlighting,
  onToggleHighlighting,
  onToggleCalculator,
  onToggleReference,
  onSelect,
  onFinish,
  onExit,
  actions,
  children,
}: TestFrameProps) {
  const [directions, setDirections] = useState(false);
  const [clockHidden, setClockHidden] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const directionsRef = useRef<HTMLButtonElement>(null);

  const closeDirections = () => {
    setDirections(false);
    directionsRef.current?.focus();
  };

  useEffect(() => {
    if (!directions) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeDirections();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [directions]);

  return (
    <div className="app theme-auto a-test">
      <header className="a-test-top">
        <div className="a-test-name">
          <p>{title}</p>
          <button
            ref={directionsRef}
            type="button"
            className="a-test-directions"
            aria-expanded={directions}
            aria-controls="practice-directions"
            onClick={() => setDirections(!directions)}
          >
            Directions
            {directions ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>

        <div className="a-test-clock">
          {!clockHidden && (
            <span className="a-num" role="timer" aria-label="Time on this question">
              {clock(seconds)}
            </span>
          )}
          <button type="button" aria-label={clockHidden ? "Show clock" : "Hide clock"} onClick={() => setClockHidden(!clockHidden)}>
            {clockHidden ? "Show" : "Hide"}
          </button>
        </div>

        <div className="a-test-tools">
          {highlighting !== undefined && (
            <Tool icon={Highlighter} label="Highlights" aria-pressed={highlighting} onClick={onToggleHighlighting} />
          )}
          {section === "math" && (
            <>
              <Tool icon={Calculator} label="Calculator" aria-pressed={calculatorOpen} onClick={onToggleCalculator} />
              <Tool icon={BookOpen} label="Reference" aria-pressed={referenceOpen} onClick={onToggleReference} />
            </>
          )}
          <Tool icon={LogOut} label="Exit" aria-label="Exit practice" onClick={onExit} />
        </div>

        {directions && (
          <section id="practice-directions" className="a-test-sheet" aria-label="Directions">
            <button type="button" className="a-icon-btn" aria-label="Close directions" onClick={closeDirections}>
              <X size={18} aria-hidden="true" />
            </button>
            <p>
              {section === "rw"
                ? "Read the passage, then choose the best answer to the question."
                : "Solve the problem, then choose the best answer or type your own. You can use the calculator and the reference sheet."}
            </p>
            <p>
              Press Check to see if you were right, and why.
              {!single && " You can also go on with Next: answers you didn't check are graded at the end."}
            </p>
            {section === "rw" && <p>Select words in the passage to highlight them or add a note.</p>}
          </section>
        )}
      </header>

      <main id="main" className="a-test-main">
        {children}
      </main>

      <footer className="a-test-foot">
        <span className="a-test-about">{about}</span>
        {!single && (
          <div className="a-test-place">
            <button
              ref={pillRef}
              type="button"
              className="a-test-pill a-num"
              aria-label={`Question ${index + 1} of ${items.length}`}
              aria-expanded={listOpen}
              aria-controls="practice-questions"
              onClick={() => setListOpen(!listOpen)}
            >
              <span>Question </span>
              {index + 1} of {items.length}
              {listOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
            </button>
            <QuestionNavigator
              id="practice-questions"
              title="Questions"
              graded
              isOpen={listOpen}
              currentIndex={index}
              items={items}
              doneLabel={finishLabel}
              onSelectQuestion={onSelect}
              onGoToCheckYourWork={onFinish}
              onClose={() => setListOpen(false)}
              triggerRef={pillRef}
            />
          </div>
        )}
        <div className="a-test-actions">{actions}</div>
      </footer>
    </div>
  );
}
