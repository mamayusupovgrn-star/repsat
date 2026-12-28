import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Check } from "lucide-react";
import { PlayerFrame } from "../components/practice/PracticePlayer";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { BreakScreen, ModuleOver, ModuleStart, SCREEN_HEADING_ID } from "../components/exam/ModuleScreens";
import { PracticeNext } from "../components/summary/PracticeNext";
import { ScoreHero } from "../components/summary/ScoreHero";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { useRunStarter } from "../components/app/useRunStarter";
import { moduleRunUrl } from "../data/questions";
import { isLost } from "../engine/timer-engine";
import type { SectionType } from "../data/schemas/question-schema";
import { MODULE_SPEC, type ModuleStage } from "../practice-test/assemble";
import {
  SECTION_NAMES,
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

/** The parts of a finished test, all ticked; the break sits between the sections */
function Steps({ test }: { test: PracticeTest }) {
  const labels = moduleOrder(test).map((key) => {
    const [section, stage] = key.split("-") as [SectionType, string];
    return `${SECTION_NAMES[section]} ${stage}`;
  });
  if (labels.length > 2) labels.splice(2, 0, "Break");
  return (
    <ol className="pt-steps" aria-label="Test progress">
      {labels.map((label) => (
        <li key={label}>
          <span className="pt-step-dot" aria-hidden="true">
            <Check size={12} strokeWidth={3} />
          </span>
          {label}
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
                  <Link key={stage} to={`/review/${runId}`} state={{ fromScore: true }} className="a-btn a-btn-ghost">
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
        and blank answers are in your Mistakes list.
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
  usePageMeta(...PAGES["/test"]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // A module takes this page's place in the history and gives it back at its end, so Back leaves the results at once
  const open = (url: string) => navigate(url, { replace: true });
  const runStarter = useRunStarter(open);
  const [now, setNow] = useState(() => Date.now());
  const [test] = useState<PracticeTest | null>(() => {
    const id = searchParams.get("id");
    if (id) return loadPracticeTests().find((t) => t.id === id) ?? null;
    // Straight after the last module there is no unfinished test, so show the one just finished
    return currentPracticeTest() ?? loadPracticeTests()[0] ?? null;
  });
  const [discardOpen, setDiscardOpen] = useState(false);

  const step = test ? nextStep(test, now) : null;
  const onBreak = step?.kind === "break";

  // The break counts down live and ends on its own, and so does a module that was left with its clock running
  const counting = onBreak || (runStarter.activeRun?.deadlineEpochMs ?? null) !== null;
  useEffect(() => {
    if (!counting) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [counting]);

  // Handing in a module, or the break ending by itself, swaps the whole screen: open the new one at its
  // top, with the focus on its name. The results have no such heading, and keep their place.
  const screen = step && `${step.kind}:${step.kind === "module" ? step.stage : ""}`;
  useEffect(() => {
    const heading = document.getElementById(SCREEN_HEADING_ID);
    if (!heading) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.focus({ preventScroll: true });
  }, [screen]);

  const startModule = (section: SectionType, stage: ModuleStage) => {
    if (!test) return;
    const url = moduleRunUrl(section, test.timingMode, 1, moduleBuild(stage));
    const active = runStarter.activeRun;
    // This module already underway: go straight back in, or start it again when its clock ran out
    if (active && active.runType === section && active.build === moduleBuild(stage)) {
      const questions = test.modules[`${section}-${stage}`]?.questionIds.length ?? 0;
      if (isLost(active, questions, Date.now())) {
        // Lost since the page last looked at the clock: say so first, the answers go only on the next press
        if (!isLost(active, questions, now)) return setNow(Date.now());
        clearActiveRun();
      }
      open(url);
    }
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

  if (step.kind === "done") {
    return (
      <PlayerFrame title="Practice test" onExit={exit}>
        <div className="pt-page">
          <Steps test={test} />
          <Results test={test} fresh={!searchParams.get("id")} />
        </div>
      </PlayerFrame>
    );
  }

  if (step.kind === "break") {
    return (
      <>
        <BreakScreen
          secondsLeft={Math.max(0, Math.ceil((step.endsAtEpochMs - now) / 1000))}
          nextSection={SECTION_NAMES[step.section]}
          onStart={() => {
            skipPracticeBreak();
            startModule(step.section, 1);
          }}
          onExit={exit}
        />
        {runStarter.dialogs}
      </>
    );
  }

  const { section, stage } = step;
  const active = runStarter.activeRun;
  const questions = test.modules[`${section}-${stage}`]?.questionIds.length ?? MODULE_SPEC[section].questions;
  const saved = active?.runType === section && active.build === moduleBuild(stage) ? active : null;
  const lost = saved !== null && isLost(saved, questions, now);
  const underway = lost ? null : saved;
  const minutesLeft = underway?.deadlineEpochMs ? Math.max(0, Math.ceil((underway.deadlineEpochMs - now) / 60_000)) : null;
  const shared = {
    questions,
    minutesAllowed: test.timingMode === "timed" ? MODULE_SPEC[section].seconds / 60 : null,
    onStart: () => startModule(section, stage),
    onExit: exit,
  };

  return (
    <>
      {stage === 2 && !saved ? (
        <ModuleOver {...shared} onDiscard={() => setDiscardOpen(true)} />
      ) : (
        <ModuleStart
          {...shared}
          title={`${SECTION_NAMES[section]}, Module ${stage}`}
          section={section}
          action={`${minutesLeft === 0 ? "Hand in" : underway ? "Resume" : "Start"} Module ${stage}`}
          aside={
            <button type="button" className="t-quiet" onClick={() => setDiscardOpen(true)}>
              Discard test
            </button>
          }
          resuming={underway !== null}
          lost={lost}
          minutesLeft={minutesLeft}
        />
      )}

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
          if (active?.build?.startsWith("pt-")) clearActiveRun();
          discardPracticeTest();
          navigate("/practice");
        }}
      />
    </>
  );
}
