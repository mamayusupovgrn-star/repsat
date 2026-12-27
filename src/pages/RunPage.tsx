import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import { RecoveryNotice } from "../components/app/RecoveryNotice";
import { usePageMeta } from "../components/app/usePageMeta";
import { useRunStarter } from "../components/app/useRunStarter";
import { ModuleStart, SCREEN_HEADING_ID } from "../components/exam/ModuleScreens";
import { Choice } from "../components/home/TestBuilder";
import { getBankInfo, moduleRunUrl, resolveModuleNumber, type ModuleNumber } from "../data/questions";
import type { BankInfo, RunType, SectionType } from "../data/schemas/question-schema";
import type { TimingMode } from "../storage/storage-schema";
import { getCompletedRunById, loadActiveRun } from "../storage/storage-service";
import { ExamRunPage } from "./ExamRunPage";

/** "Ready to start?" before a module. Nothing is saved and no clock runs until Start is pressed. */
function Ready({
  section,
  bank,
  url,
  timing,
  onTiming,
  notice,
  onStart,
}: {
  section: SectionType;
  bank: BankInfo;
  url: string;
  timing: TimingMode;
  onTiming: (timing: TimingMode) => void;
  notice: ReactNode;
  onStart: () => void;
}) {
  const navigate = useNavigate();
  const { runs, start, dialogs } = useRunStarter((to) => (to === url ? onStart() : navigate(to)));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById(SCREEN_HEADING_ID)?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <ModuleStart
        title={bank.title}
        section={section}
        questions={bank.questions.length}
        minutesAllowed={timing === "timed" && bank.defaultDurationSeconds ? bank.defaultDurationSeconds / 60 : null}
        action="Start"
        aside={
          runs.length === 0 && (
            <button type="button" className="t-quiet" onClick={() => start(moduleRunUrl("intro", "untimed"))}>
              New here? Take the intro tour
            </button>
          )
        }
        notice={notice}
        onStart={() => start(url)}
        onExit={() => navigate("/practice")}
      >
        <Choice
          label="Timing"
          hideLabel
          variant="seg"
          value={timing}
          onChange={onTiming}
          options={[
            { value: "timed", label: "Timed" },
            { value: "untimed", label: "Untimed" },
          ]}
        />
      </ModuleStart>
      {dialogs}
    </>
  );
}

function Run({
  runType,
  moduleNumber,
  build,
  bank,
  askedTiming,
}: {
  runType: RunType;
  moduleNumber: ModuleNumber;
  build: string | undefined;
  bank: BankInfo;
  askedTiming: TimingMode;
}) {
  const [{ run: saved, corrupted }] = useState(loadActiveRun);
  const navigate = useNavigate();
  const { search, state } = useLocation();
  // The test finished at this address, when the page was refreshed or came back to
  const [finished] = useState(() => (state?.finished ? getCompletedRunById(state.finished) : null));
  const resumed =
    saved?.runType === runType && resolveModuleNumber(saved.moduleNumber) === moduleNumber && saved.build === build;
  // The intro tour has no clock, and a practice test has its own page before each module
  const [started, setStarted] = useState(resumed || runType === "intro" || bank.version === "practice-test-1");
  const [timing, setTiming] = useState<TimingMode>(resumed ? saved.timingMode : askedTiming);
  const [recovered, setRecovered] = useState(corrupted);
  const notice = recovered && <RecoveryNotice onDismiss={() => setRecovered(false)} />;

  if (finished && !resumed) return <Navigate to={`/review/${finished.runId}`} replace />;
  if (started || runType === "intro") {
    return (
      <ExamRunPage
        runType={runType}
        moduleNumber={moduleNumber}
        build={build}
        timingMode={timing}
        notice={notice}
        onAgain={() => {
          navigate({ search }, { replace: true, preventScrollReset: true });
          setStarted(false);
        }}
      />
    );
  }
  return (
    <Ready
      section={runType}
      bank={bank}
      url={moduleRunUrl(runType, timing, moduleNumber, build)}
      timing={timing}
      onTiming={setTiming}
      notice={notice}
      onStart={() => {
        setRecovered(false);
        setStarted(true);
      }}
    />
  );
}

/** A test's address: a module opens on "Ready to start?", or on the test itself when it is already going on */
export function RunPage({ runType }: { runType: RunType }) {
  const [searchParams] = useSearchParams();
  const moduleNumber: ModuleNumber = runType === "intro" ? 1 : resolveModuleNumber(searchParams.get("module"));
  const bank = getBankInfo(runType, moduleNumber, searchParams.get("build"));
  usePageMeta(bank.title);
  // Only a build id that names a real test is kept, so a bad link runs (and saves) the plain set
  const build =
    bank.version === "built-1" || bank.version === "practice-test-1" ? (searchParams.get("build") ?? undefined) : undefined;

  return (
    // Another set under the same address is another test: it starts from nothing
    <Run
      key={`${moduleNumber}:${build}`}
      runType={runType}
      moduleNumber={moduleNumber}
      build={build}
      bank={bank}
      askedTiming={runType === "intro" || searchParams.get("mode") === "untimed" ? "untimed" : "timed"}
    />
  );
}
