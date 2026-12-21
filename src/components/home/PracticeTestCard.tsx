import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { SectionType } from "../../data/schemas/question-schema";
import { moduleRunUrl } from "../../data/questions";
import { MODULE_SPEC } from "../../practice-test/assemble";
import {
  SECTION_NAMES,
  currentPracticeTest,
  loadPracticeTests,
  moduleBuild,
  nextStep,
  practiceTestResult,
  startPracticeTest,
} from "../../practice-test/store";
import type { TimingMode } from "../../storage/storage-schema";
import { Choice } from "./TestBuilder";

type Scope = "full" | SectionType;

const SECTIONS: Record<Scope, SectionType[]> = { full: ["rw", "math"], rw: ["rw"], math: ["math"] };

const questionsIn = (sections: SectionType[]) => sections.reduce((sum, s) => sum + MODULE_SPEC[s].questions * 2, 0);
const minutesIn = (sections: SectionType[]) => sections.reduce((sum, s) => sum + (MODULE_SPEC[s].seconds / 60) * 2, 0);
const hours = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`);

export function PracticeTestCard({ onStart }: { onStart: (targetUrl: string) => void }) {
  const [scope, setScope] = useState<Scope>("full");
  const [timing, setTiming] = useState<TimingMode>("timed");
  const [current] = useState(currentPracticeTest);
  const [last] = useState(() => loadPracticeTests().find((t) => t.completedAtEpochMs !== undefined) ?? null);
  const sections = SECTIONS[scope];

  const start = () => {
    startPracticeTest(sections, timing);
    onStart(moduleRunUrl(sections[0], timing, 1, moduleBuild(1)));
  };

  const lastResult = last ? practiceTestResult(last) : null;
  const lastRange = lastResult ? (lastResult.total ?? lastResult.sections[0]) : null;
  const step = current ? nextStep(current, Date.now()) : null;

  return (
    <section id="test" aria-labelledby="test-heading" className="pr-block">
      <div className="pr-block-head">
        <h2 id="test-heading" className="pr-h2">
          Full practice test
        </h2>
        <p className="pr-note">
          Two modules per section. Module 2 gets harder or easier depending on how you do in Module 1, like the real
          SAT.
        </p>
      </div>

      {lastRange && last && (
        <p className="pr-last">
          Last practice test: <b>{lastRange.low}–{lastRange.high}</b> (rough estimate).{" "}
          <Link to={`/test?id=${last.id}`}>See results</Link>
        </p>
      )}

      {current && step ? (
        <div className="pr-ticket pr-test-ticket" data-subject={step.kind === "module" ? step.section : undefined}>
          <div className="pr-ticket-top">
            <p className="pr-ticket-kicker">In progress</p>
            <p className="pr-ticket-title">
              {current.sections.length === 2 ? "Full practice test" : `Practice test · ${SECTION_NAMES[current.sections[0]]}`}
            </p>
          </div>
          <div className="pr-ticket-body">
            <p className="pr-ticket-line">
              {step.kind === "break"
                ? `On break. ${SECTION_NAMES[step.section]} is next.`
                : step.kind === "module"
                  ? `Next: ${SECTION_NAMES[step.section]}, Module ${step.stage}.`
                  : "Finished."}
            </p>
            <div className="pr-ticket-foot">
              <Link to="/test" className="pr-start">
                <span>Continue test</span>
                <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="pr-build">
          <div className="pr-picks">
            <Choice
              label="What to take"
              value={scope}
              onChange={setScope}
              options={(["full", "rw", "math"] as const).map((value) => ({
                value,
                label: value === "full" ? "Both sections" : SECTION_NAMES[value],
                detail: `${questionsIn(SECTIONS[value])} questions · ${hours(minutesIn(SECTIONS[value]))}`,
              }))}
            />
          </div>

          <section aria-labelledby="test-ticket-heading" className="pr-ticket" data-subject={scope === "full" ? undefined : scope}>
            <div className="pr-ticket-top">
              <h3 id="test-ticket-heading" className="pr-ticket-kicker">
                Your practice test
              </h3>
              <p className="pr-ticket-title">
                {scope === "full" ? "Full practice test" : `Practice test\u00a0· ${SECTION_NAMES[scope]}`}
              </p>
            </div>
            <div className="pr-ticket-body">
              <dl className="pr-ticket-stats">
                <div>
                  <dt>Questions</dt>
                  <dd>{questionsIn(sections)}</dd>
                </div>
                <div>
                  <dt>{timing === "timed" ? "Minutes" : "Timer"}</dt>
                  <dd>{timing === "timed" ? minutesIn(sections) : "Off"}</dd>
                </div>
                <div>
                  <dt>Modules</dt>
                  <dd>{sections.length * 2}</dd>
                </div>
              </dl>
              <p className="pr-ticket-line">Ends with an estimated score range</p>
              <p className="pr-ticket-line pr-ticket-soft">
                {sections.length === 2 ? "Plus a 10-minute break between sections. " : ""}You can stop between modules and
                come back later.
              </p>
              <div className="pr-ticket-foot">
                <Choice
                  label="Practice test timing"
                  hideLabel
                  variant="seg"
                  value={timing}
                  onChange={setTiming}
                  options={[
                    { value: "timed", label: "Timed" },
                    { value: "untimed", label: "Untimed" },
                  ]}
                />
                <button type="button" onClick={start} className="pr-start">
                  <span>Start test</span>
                  <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
