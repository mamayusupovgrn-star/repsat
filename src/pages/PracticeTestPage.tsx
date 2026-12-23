import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Check } from "lucide-react";
import { PlayerFrame } from "../components/practice/PracticePlayer";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { PracticeNext } from "../components/summary/PracticeNext";
import { ScoreHero } from "../components/summary/ScoreHero";
import { usePageMeta } from "../components/app/usePageMeta";
import { useRunStarter } from "../components/app/useRunStarter";
import { moduleRunUrl } from "../data/questions";
import type { SectionType } from "../data/schemas/question-schema";
import { MODULE_SPEC, type ModuleStage } from "../practice-test/assemble";
import {
  SECTION_NAMES,
  type ModuleKey,
  type PracticeTest,
  currentPracticeTest,
  discardPracticeTest,
  loadPracticeTests,
  moduleBuild,
  moduleOrder,
  nextStep,
  practiceTestResult,
  skipPracticeBreak,
} from "../practice-test/store";
import { gradeRun } from "../progress/stats";
import { clearActiveRun } from "../storage/storage-service";

const TOOLS: Record<SectionType, string> = {
  rw: "Timer, highlighter, cross-out and flag for review",
  math: "Timer, calculator, reference sheet, cross-out and flag for review",
};

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/** The steps of the test with the current one marked; the break sits between the sections */
function Steps({ test, current }: { test: PracticeTest; current: ModuleKey | "break" | null }) {
  const items: Array<{ key: ModuleKey | "break"; label: string }> = [];
  moduleOrder(test).forEach((key, i) => {
    if (i === 2) items.push({ key: "break", label: "Break" });
    const [section, stage] = key.split("-") as [SectionType, string];
    items.push({ key, label: `${SECTION_NAMES[section]} ${stage}` });
  });
  const currentIndex = current === null ? items.length : items.findIndex((item) => item.key === current);
  return (
    <ol className="pt-steps" aria-label="Test progress">
      {items.map((item, i) => (
        <li key={item.key} data-state={i < currentIndex ? "done" : i === currentIndex ? "now" : "next"}>
          <span className="pt-step-dot" aria-hidden="true">
            {i < currentIndex && <Check size={12} strokeWidth={3} />}
          </span>
          {item.label}
          {i === currentIndex && <span className="sr-only"> (current)</span>}
        </li>
      ))}
    </ol>
  );
}

function Results({ test, fresh }: { test: PracticeTest; fresh: boolean }) {
  const result = practiceTestResult(test);
  const headline = result.total ?? result.sections[0];
  return (
    <section className="pt-card" aria-labelledby="pt-score-heading">
      <h1 id="pt-score-heading" className="pt-kicker">
        Practice test finished
      </h1>
      <ScoreHero
        label={`Estimated SAT ${result.total ? "" : `${SECTION_NAMES[result.sections[0].section]} `}score`}
        correct={result.sections.reduce((sum, s) => sum + s.correct, 0)}
        total={result.sections.reduce((sum, s) => sum + s.total, 0)}
        estimate={{ ...headline, outOf: result.total ? 1600 : 800 }}
        fresh={fresh}
      />

      <ul className="pt-sections">
        {result.sections.map((s) => (
          <li key={s.section}>
            <div>
              <h2 className="pt-section-name">{SECTION_NAMES[s.section]}</h2>
              <p className="pt-note">
                {s.correct} of {s.total} right · {s.route === "harder" ? "Harder" : "Easier"} Module 2 · Likely {s.low} to{" "}
                {s.high}
              </p>
            </div>
            <b className="pt-section-score">
              {s.score}
            </b>
            <div className="pt-reviews">
              {([1, 2] as const).map((stage) => {
                const runId = test.modules[`${s.section}-${stage}`]?.runId;
                return runId ? (
                  <Link key={stage} to={`/review/${runId}`} className="a-btn a-btn-ghost">
                    Review Module {stage}
                  </Link>
                ) : null;
              })}
            </div>
          </li>
        ))}
      </ul>

      <PracticeNext answers={Object.values(test.modules).flatMap((module) => gradeRun({ submittedAnswers: module.answers ?? {} }))} />

      <p className="pt-fine">
        Estimated from how many you got right and which Module 2 you earned, using the score tables the College Board
        prints for its practice tests. The real SAT also weighs every question, so your official score can differ. Wrong
        answers are in your Mistakes list.
      </p>
      <div className="pt-actions">
        <Link to="/mistakes" className="a-btn a-btn-ghost">
          Go to Mistakes
        </Link>
        <Link to="/practice" className="a-btn a-btn-ghost">
          Back to Practice
        </Link>
      </div>
    </section>
  );
}

export function PracticeTestPage() {
  usePageMeta("Practice test");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const runStarter = useRunStarter();
  const [now, setNow] = useState(() => Date.now());
  const [test, setTest] = useState<PracticeTest | null>(() => {
    const id = searchParams.get("id");
    if (id) return loadPracticeTests().find((t) => t.id === id) ?? null;
    // Straight after the last module there is no unfinished test, so show the one just finished
    return currentPracticeTest() ?? loadPracticeTests()[0] ?? null;
  });
  const [discardOpen, setDiscardOpen] = useState(false);

  const step = test ? nextStep(test, now) : null;
  const onBreak = step?.kind === "break";

  // The break counts down live and ends on its own
  useEffect(() => {
    if (!onBreak) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [onBreak]);

  const startModule = (section: SectionType, stage: ModuleStage) => {
    if (!test) return;
    const url = moduleRunUrl(section, test.timingMode, 1, moduleBuild(stage));
    const active = runStarter.activeRun;
    // This module already underway: go straight back in
    if (active && active.runType === section && active.build === moduleBuild(stage)) navigate(url);
    else runStarter.start(url);
  };

  const exit = () => navigate("/practice");

  if (!test || !step) {
    return (
      <PlayerFrame title="Practice test" onExit={exit}>
        <section className="pt-card">
          <h1 className="a-h1">No practice test in progress</h1>
          <p className="pt-note">Start one from Practice. It takes about 2 hours 14 minutes for both sections.</p>
          <div className="pt-actions">
            <Link to="/practice" className="a-btn a-btn-primary">
              Go to Practice
            </Link>
          </div>
        </section>
      </PlayerFrame>
    );
  }

  const resuming =
    step.kind === "module" &&
    runStarter.activeRun?.runType === step.section &&
    runStarter.activeRun.build === moduleBuild(step.stage);

  return (
    <PlayerFrame title="Practice test" onExit={exit}>
      <div className="pt-page">
        <Steps
          test={test}
          current={step.kind === "done" ? null : step.kind === "break" ? "break" : `${step.section}-${step.stage}`}
        />

        {step.kind === "done" && <Results test={test} fresh={!searchParams.get("id")} />}

        {step.kind === "break" && (
          <section className="pt-card" aria-labelledby="pt-break-heading">
            <p className="pt-kicker">Break</p>
            <h1 id="pt-break-heading" className="a-h1">
              Take 10 minutes
            </h1>
            <p className="pt-clock" role="timer" aria-live="off">
              {clock(Math.max(0, Math.ceil((step.endsAtEpochMs - now) / 1000)))}
            </p>
            <p className="pt-note">
              Stand up, drink some water. {SECTION_NAMES[step.section]} starts when the break ends, or now if you're
              ready.
            </p>
            <div className="pt-actions">
              <button
                type="button"
                className="a-btn a-btn-primary"
                onClick={() => {
                  skipPracticeBreak();
                  setTest(currentPracticeTest());
                  setNow(Date.now());
                }}
              >
                End break now
              </button>
            </div>
          </section>
        )}

        {step.kind === "module" && (
          <section className="pt-card" aria-labelledby="pt-module-heading">
            <p className="pt-kicker">{SECTION_NAMES[step.section]}</p>
            <h1 id="pt-module-heading" className="a-h1">
              {step.stage === 1 ? "Module 1" : "Module 2 is ready"}
            </h1>
            <p className="pt-note">
              {test.modules[`${step.section}-${step.stage}`]?.questionIds.length} questions ·{" "}
              {test.timingMode === "timed" ? `${MODULE_SPEC[step.section].seconds / 60} minutes` : "untimed"} ·{" "}
              {TOOLS[step.section]}
            </p>
            {step.stage === 2 && (
              <p className="pt-note">Like the real test, Module 2 was chosen from how you did in Module 1.</p>
            )}
            <div className="pt-actions">
              <button type="button" className="a-btn a-btn-primary" onClick={() => startModule(step.section, step.stage)}>
                {resuming ? `Resume Module ${step.stage}` : `Start Module ${step.stage}`}
              </button>
              <button type="button" className="a-btn a-btn-ghost" onClick={() => setDiscardOpen(true)}>
                Discard test
              </button>
            </div>
          </section>
        )}
      </div>

      {runStarter.dialogs}
      <ConfirmDialog
        isOpen={discardOpen}
        title="Discard this practice test?"
        body="Modules you finished stay in your history and Mistakes, but this test won't get a score."
        cancelLabel="Keep test"
        confirmLabel="Discard test"
        confirmVariant="destructive"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          const active = runStarter.activeRun;
          if (active?.build?.startsWith("pt-")) clearActiveRun();
          discardPracticeTest();
          navigate("/practice");
        }}
      />
    </PlayerFrame>
  );
}
