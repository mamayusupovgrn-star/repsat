import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { ArrowLeft, X } from "lucide-react";
import { findPoolTopic, skillOf } from "../../data/pool";
import type { Question, QuestionAsset } from "../../data/schemas/question-schema";
import { addOrReplaceHighlight, deleteHighlight, updateHighlight, type HighlightRecord } from "../../engine/highlight-engine";
import { gradeSingleQuestion } from "../../engine/scoring-engine";
import { recordActivity } from "../../progress/activity";
import { toIsoDay } from "../../progress/dates";
import { PRACTICE_ONLY } from "../../progress/mistakes";
import { lastGiven, nextLeft, type TopicAnswer, type TopicAnswers } from "../../progress/topic-answers";
import type { CrossedOut, TopicMarks } from "../../progress/topic-marks";
import { DiagramZoomModal } from "../exam/DiagramZoomModal";
import { GridInInput } from "../exam/GridInInput";
import { Explanation } from "../exam/Explanation";
import { MathText } from "../exam/MathText";
import { McqOptions } from "../exam/McqOptions";
import { PassagePane } from "../exam/PassagePane";
import { QuestionStrip } from "../exam/QuestionStrip";
import { SplitPane } from "../exam/SplitPane";
import { Learned } from "./Learned";
import { LessonPanel, useLessonPlace } from "./LessonPanel";
import { ReportQuestion } from "./ReportQuestion";
import { useWelcome, WelcomeNote } from "./WelcomeLine";
import { TestFrame } from "./TestFrame";
import { INITIAL_CALCULATOR_STATE } from "../tools/calculator-state";
import { dockHeight, type PanelPlace } from "../tools/FloatingPanel";
import { GraphingCalculator } from "../tools/GraphingCalculator";
import { ReferenceSheetModal } from "../tools/ReferenceSheetModal";
import { useKeptGraph } from "../tools/useKeptGraph";
import { DIFFICULTY, LEVELS } from "./difficulty";
import { useReviewStep } from "../summary/useReviewStep";
import { PracticeResults, type PracticeResultsProps } from "./PracticeResults";

/** Full-screen frame for the screens around the questions: close button and title */
export function PlayerFrame({
  title,
  onExit,
  mainRef,
  mainLabel,
  children,
}: {
  title: string;
  onExit: () => void;
  mainRef?: Ref<HTMLElement>;
  mainLabel?: string;
  children: ReactNode;
}) {
  return (
    <div className="app theme-auto a-player">
      <header className="a-player-top">
        <button type="button" className="a-icon-btn" aria-label="Close practice" onClick={onExit}>
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <p className="a-player-title">{title}</p>
      </header>
      <main ref={mainRef} id="main" className="a-player-main" aria-label={mainLabel}>
        {children}
      </main>
    </div>
  );
}

/** "Incorrect. You chose C. The correct answer is B." in plain words */
function resultSentence(question: Question, answer: string | null, correct: boolean): string {
  if (correct) return "Correct.";
  const { correctAnswerDisplay } = gradeSingleQuestion(question, null);
  const yours = answer?.trim()
    ? `You ${question.type === "mcq" ? "chose" : "entered"} ${answer.trim()}. `
    : "";
  return `Incorrect. ${yours}The correct answer is ${correctAnswerDisplay}.`;
}

/** The verdict line, an optional note and the explanation, shown under a checked question */
export function Feedback({
  question,
  answer,
  correct,
  note,
  learned,
  skill,
  welcome,
}: {
  question: Question;
  answer: string | null;
  correct: boolean;
  note?: string;
  /** Shown in place of the note when this answer was a mistake's last step */
  learned?: ReactNode;
  /** Named here when the question was one of many skills */
  skill?: string;
  /** What the site is, for a new student's first checked answer */
  welcome?: ReactNode;
}) {
  const [verdict, ...rest] = resultSentence(question, answer, correct).split(" ");
  return (
    <div className="a-result">
      <p className="a-result-line">
        <strong data-correct={correct}>{verdict}</strong> {rest.join(" ")}
      </p>
      {learned ?? (note && <p className="a-result-note">{note}</p>)}
      {skill && <p className="a-result-note">Skill: {skill}</p>}
      {welcome}
      <section className="a-explain" aria-labelledby={`explain-${question.id}`}>
        <h3 id={`explain-${question.id}`} className="a-explain-head">
          Explanation
        </h3>
        <div className="a-explain-text">
          <Explanation text={question.explanation} />
        </div>
      </section>
      <ReportQuestion questionId={question.id} />
    </div>
  );
}

export interface PracticePlayerProps {
  title: string;
  questions: Question[];
  /**
   * Called once per graded answer; may return a note such as "Next review in 3 days".
   * `learned` marks a mistake's last step, with how many are learned now.
   */
  onResult: (question: Question, answer: string | null, correct: boolean) => string | { note: string; learned: number } | void;
  onExit: () => void;
  finishLabel: string;
  /** Where the end of the set leads, when it is more than leaving */
  after?: PracticeResultsProps["after"];
  /** Keeps the answers for the next visit. The set then opens where it was left, or on the results when all is done. */
  memory?: {
    load: () => Record<string, TopicAnswer & { at?: number }>;
    /** Gets only the answers that changed */
    save: (answers: TopicAnswers) => void;
    loadMarks?: () => Record<string, TopicMarks>;
    /** Gets only the marks that changed */
    saveMarks?: (marks: Record<string, TopicMarks>) => void;
    startOver?: () => void;
    /** Opens on the results, also when questions are left */
    atResults?: boolean;
  };
  onFix?: PracticeResultsProps["onFix"];
  nextSkill?: PracticeResultsProps["nextSkill"];
  /** The skill whose lesson can be opened here (data/lessons.ts) */
  lesson?: string;
  /** Under every question, after its explanation */
  below?: ReactNode;
  /** In the top bar, beside Directions */
  inBar?: ReactNode;
  /** Lists the questions by difficulty, with a way to a random one of a level */
  byLevel?: boolean;
  /** Questions of many skills: each one's skill is named only once it is checked, as the test never tells it */
  mixed?: boolean;
  /** Questions without an end: `questions` holds the first, and each next one is drawn when it is needed */
  draw?: {
    /** How many are left of each level */
    left: () => Record<Level, number>;
    /** Nothing when none is left, or when it can't be downloaded */
    next: (level?: Level) => Question | undefined | Promise<Question | undefined>;
  };
}

type Level = (typeof LEVELS)[number];

const NO_MARKS: TopicMarks = { flagged: false, crossedOut: [], highlights: [] };

interface Graded {
  correct: boolean;
  note?: string;
  learned?: number;
}

const isAnswered = (answer: string | null | undefined) => Boolean(answer && answer.trim() !== "");

/**
 * Questions one at a time with Back, Check and Next. Check is optional: answers left
 * unchecked are graded when the set ends or is left, and unanswered ones are skipped.
 * A one-question set (the daily question) is Check, then finish.
 */
export function PracticePlayer({ title, questions: given, onResult, onExit, finishLabel, after, memory, onFix, nextSkill, lesson, below, inBar, byLevel, mixed, draw }: PracticePlayerProps) {
  const [drawn, setDrawn] = useState(given);
  const questions = draw ? drawn : given;
  const [remembered] = useState(() => {
    const saved = memory?.load() ?? {};
    return questions.map(({ id }) => saved[id]);
  });
  const [rememberedMarks] = useState(() => {
    const saved = memory?.loadMarks?.() ?? {};
    return questions.map(({ id }): TopicMarks => saved[id] ?? NO_MARKS);
  });
  const [index, setIndex] = useState(
    () => nextLeft(remembered.map(Boolean), lastGiven(remembered)) ?? Math.max(0, remembered.findIndex((entry) => !entry.checked)),
  );
  const [answers, setAnswers] = useState<Array<string | null>>(() => remembered.map((entry) => entry?.answer ?? null));
  const [graded, setGraded] = useState<Array<Graded | undefined>>(() =>
    remembered.map((entry, i) =>
      entry?.checked ? { correct: gradeSingleQuestion(questions[i], entry.answer).outcome === "correct" } : undefined,
    ),
  );
  const [crossedOut, setCrossedOut] = useState<CrossedOut[]>(() => rememberedMarks.map((marks) => marks.crossedOut));
  const [bookmarked, setBookmarked] = useState<boolean[]>(() => rememberedMarks.map((marks) => marks.flagged));
  const [seconds, setSeconds] = useState<number[]>(() => remembered.map((entry) => entry?.seconds ?? 0));
  const [crossOutMode, setCrossOutMode] = useState(false);
  const [finished, setFinished] = useState(() => remembered.every((entry) => (entry ? entry.checked : memory?.atResults)));
  const lastAnswered = useRef(lastGiven(remembered));
  // Random questions of one level, until a number is chosen from the list. `trail` is the way back.
  const [random, setRandom] = useState<{ level: Level; trail: number[] } | null>(null);
  // Where a mistake was just learned: its animation plays there once
  const [justLearned, setJustLearned] = useState<number | "end" | null>(null);
  // A new student reads what the site is under the first answer they check, and only there
  const welcome = useWelcome();
  const [welcomedAt, setWelcomedAt] = useState<number | null>(null);
  // A question opened from the results is a step of its own, so the browser's Back button returns to them
  const { review: looking, open: openLook, close: backToResults } = useReviewStep<true>();
  const [looked, setLooked] = useState(false);
  const onResults = finished && !looking;
  const resultRef = useRef<HTMLDivElement>(null);
  // One calculator for the whole set, as on the test: what the student typed or graphed stays between questions
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calculatorState, setCalculatorState] = useState(INITIAL_CALCULATOR_STATE);
  const graphRef = useKeptGraph(`${title}:${given[0]?.id}`);
  const [calculatorPlace, setCalculatorPlace] = useState<PanelPlace | null>(null);
  const [referencePlace, setReferencePlace] = useState<PanelPlace | null>(null);
  const [referenceOpen, setReferenceOpen] = useState(false);
  // The panel opened or touched last lies on top
  const [topPanel, setTopPanel] = useState<"calculator" | "reference">("calculator");
  const [highlights, setHighlights] = useState<HighlightRecord[][]>(() => rememberedMarks.map((marks) => marks.highlights));
  const [highlighting, setHighlighting] = useState(true);
  const [zoomed, setZoomed] = useState<{ asset: QuestionAsset; from: HTMLElement | null } | null>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  // Drawing: the level asked for, a question on its way, and one that didn't come
  const [wanted, setWanted] = useState<Level>();
  const [waiting, setWaiting] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const lessonPlace = useLessonPlace();
  const closeLesson = useCallback(() => setLessonOpen(false), []);

  // The missed questions, once the student wants another try
  const [again, setAgain] = useState<Question[] | null>(null);

  const question = questions[index];
  const answer = answers[index];
  const result = graded[index];
  const isLast = index === questions.length - 1;
  const single = questions.length === 1 && !draw;
  const topic = mixed ? findPoolTopic(skillOf(question.id) ?? "") : undefined;
  const lessonSlug = topic?.slug ?? lesson;

  // A stopwatch per question, paused once it's graded and while the lesson hides it
  const hidden = lessonOpen && !lessonPlace;
  useEffect(() => {
    if (onResults || result || hidden) return;
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev.map((value, i) => (i === index ? value + 1 : value)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [index, onResults, result, hidden]);

  // Every answer is kept as it is given, so closing the page at any moment loses nothing
  const kept = useRef(remembered);
  const keep = memory?.save;
  useEffect(() => {
    if (!keep) return;
    const changed: TopicAnswers = {};
    kept.current = questions.map(({ id }, i) => {
      const before = kept.current[i];
      const now = { answer: answers[i] ?? "", checked: Boolean(graded[i]), seconds: seconds[i] };
      if (now.answer === (before?.answer ?? "") && now.checked === Boolean(before?.checked)) return before;
      return (changed[id] = now);
    });
    if (Object.keys(changed).length > 0) keep(changed);
    // The clock alone is no reason to save
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, graded]);

  const keptMarks = useRef(rememberedMarks);
  const keepMarks = memory?.saveMarks;
  useEffect(() => {
    if (!keepMarks) return;
    const changed: Record<string, TopicMarks> = {};
    keptMarks.current = questions.map(({ id }, i) => {
      const before = keptMarks.current[i];
      const now = { flagged: bookmarked[i], crossedOut: crossedOut[i], highlights: highlights[i] };
      const same = now.flagged === before.flagged && now.crossedOut === before.crossedOut && now.highlights === before.highlights;
      return same ? before : (changed[id] = now);
    });
    if (Object.keys(changed).length > 0) keepMarks(changed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookmarked, crossedOut, highlights]);

  const update = <T,>(list: T[], at: number, value: T) => list.map((item, i) => (i === at ? value : item));

  const answerWith = (value: string | null) => {
    lastAnswered.current = index;
    setAnswers(update(answers, index, value));
  };

  const grade = (at: number): Graded => {
    const correct = gradeSingleQuestion(questions[at], answers[at]).outcome === "correct";
    const result = onResult(questions[at], answers[at], correct) ?? undefined;
    return typeof result === "object" ? { correct, ...result } : { correct, note: result };
  };

  const goTo = (at: number) => {
    setIndex(at);
    setJustLearned(null);
    setStuck(false);
    // The next question's lesson would tell its skill
    if (mixed) setLessonOpen(false);
    setCrossOutMode(false);
    window.scrollTo?.({ top: 0 });
  };

  const check = () => {
    const now = grade(index);
    setGraded(update(graded, index, now));
    if (now.learned) setJustLearned(index);
    if (welcome && welcomedAt === null) setWelcomedAt(index);
    // The result (.a-open) has its full height as soon as it is drawn, one frame from now: then it is brought into view
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => resultRef.current?.scrollIntoView?.({ behavior: still ? "auto" : "smooth", block: "nearest" }), 60);
  };

  const gradeAll = () => {
    const all = graded.map((g, i) => g ?? (isAnswered(answers[i]) ? grade(i) : undefined));
    setGraded(all);
    setJustLearned(all.some((g, i) => g?.learned && !graded[i]) ? "end" : null);
    return all;
  };

  /** Puts a drawn question at a place: the next one, or that of a question left untouched */
  const place = (at: number, drawnQuestion: Question) => {
    const put = <T,>(value: T) => (list: T[]) => [...list.slice(0, at), value, ...list.slice(at + 1)];
    const marks = memory?.loadMarks?.()[drawnQuestion.id] ?? NO_MARKS;
    keptMarks.current = put(marks)(keptMarks.current);
    kept.current = put<(typeof kept.current)[number]>(undefined!)(kept.current);
    setDrawn(put(drawnQuestion));
    setAnswers(put<string | null>(null));
    setGraded(put<Graded | undefined>(undefined));
    setCrossedOut(put(marks.crossedOut));
    setBookmarked(put(marks.flagged));
    setHighlights(put(marks.highlights));
    setSeconds(put(0));
    goTo(at);
  };

  const drawTo = (at: number, level?: Level) => {
    if (waiting) return;
    const arrive = (next: Question | undefined) => {
      setWaiting(false);
      if (next) place(at, next);
      else setStuck(true);
    };
    const next = draw!.next(level);
    if (!(next instanceof Promise)) return arrive(next);
    setWaiting(true);
    void next.then(arrive);
  };

  /** Drawn questions that were skipped are not part of the results: they come again another time */
  const dropSkipped = (all: Array<Graded | undefined>) => {
    const done = all.flatMap((g, i) => (g ? [i] : []));
    const places = done.length > 0 ? done : [index];
    const only = <T,>(list: T[]) => places.map((i) => list[i]);
    kept.current = only(kept.current);
    keptMarks.current = only(keptMarks.current);
    setDrawn(only);
    setAnswers(only);
    setGraded(only(all));
    setCrossedOut(only);
    setBookmarked(only);
    setHighlights(only);
    setSeconds(only);
    setIndex(places.length - 1);
    lastAnswered.current = done.length - 1;
  };

  const finish = () => {
    const all = gradeAll();
    if (draw) dropSkipped(all);
    setRandom(null);
    setFinished(true);
    window.scrollTo?.({ top: 0 });
  };

  // Opened from the results: at the top. Back on them: with the answers given meanwhile, before they are drawn.
  useLayoutEffect(() => {
    if (looking) window.scrollTo?.({ top: 0, behavior: "instant" });
    else if (looked) gradeAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [looking]);
  const toResults = looking ? backToResults : finish;

  const leave = () => {
    // A set with a memory keeps its answers, and the next page grades them
    if (!memory && !single) graded.forEach((g, i) => !g && isAnswered(answers[i]) && grade(i));
    onExit();
  };

  /** The level's questions without an answer. One already shown comes again only when no other is left. */
  const leftOf = (level: Level) => {
    const left = questions.flatMap((q, i) => (q.difficulty === level && i !== index && !graded[i] && !isAnswered(answers[i]) ? [i] : []));
    const unseen = left.filter((i) => !random?.trail.includes(i));
    return unseen.length > 0 ? unseen : left;
  };
  const goRandom = (level: Level) => {
    const left = leftOf(level);
    setRandom({ level, trail: [...(random?.trail ?? []), index] });
    goTo(left[Math.floor(Math.random() * left.length)]);
  };

  const left = draw?.left();
  const level = wanted && left?.[wanted] ? wanted : undefined;
  const noneLeft = !left || LEVELS.every((one) => left[one] === 0);
  const atEnd = random ? leftOf(random.level).length === 0 : isLast && (noneLeft || Boolean(looking));

  const next = () => {
    if (single) (after?.go ?? onExit)();
    else if (atEnd) toResults();
    else if (random) goRandom(random.level);
    else if (isLast) drawTo(index + 1, level);
    else goTo(index + 1);
  };

  const back = () => {
    if (!random) return goTo(index - 1);
    const trail = random.trail.slice(0, -1);
    setRandom(trail.length > 0 ? { ...random, trail } : null);
    goTo(random.trail.at(-1)!);
  };

  const questionName = single ? undefined : left ? `Question ${index + 1}` : `Question ${index + 1} of ${questions.length}`;
  const mainRef = useRef<HTMLElement>(null);
  const announcementRef = useRef<HTMLParagraphElement>(null);
  const shownNow = onResults ? "results" : `${question.id} ${result ? "checked" : ""}`;
  const shownRef = useRef(shownNow);
  useLayoutEffect(() => {
    const justChecked = shownNow === `${shownRef.current}checked`;
    if (shownRef.current === shownNow) return;
    shownRef.current = shownNow;
    // The button that was pressed is often gone (Check, Back), and a checked answer box is switched off: focus
    // then goes to what is new, which reads out its name. Next keeps the focus, so the question is announced.
    const focused = document.activeElement;
    const lost = !focused || focused === document.body || focused.matches(":disabled");
    if (announcementRef.current && !justChecked) announcementRef.current.textContent = lost ? "" : (questionName ?? "");
    if (!lost) return;
    const target = justChecked ? resultRef.current : mainRef.current;
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });

  if (again) {
    return (
      <PracticePlayer
        title={title}
        questions={again}
        finishLabel="Finish practice"
        lesson={lesson}
        mixed={mixed}
        onExit={onExit}
        after={after}
        onResult={() => {
          recordActivity(toIsoDay(new Date()), 1);
          return PRACTICE_ONLY;
        }}
      />
    );
  }

  if (onResults) {
    const learned = graded.flatMap((g) => g?.learned ?? []);
    return (
      <PlayerFrame title={title} onExit={onExit} mainRef={mainRef} mainLabel="Results">
        <PracticeResults
          title={title}
          questions={questions}
          results={questions.map((q, i) => {
            const submittedAnswer = isAnswered(answers[i]) ? answers[i] : null;
            return {
              ...gradeSingleQuestion(q, submittedAnswer),
              questionId: q.id,
              questionNumber: i + 1,
              section: q.section,
              domain: q.domain,
              type: q.type,
              submittedAnswer,
              flagged: bookmarked[i],
              seconds: seconds[i],
            };
          })}
          learned={
            learned.length > 0 && <Learned count={learned.length} total={Math.max(...learned)} fresh={justLearned === "end"} />
          }
          lastGiven={lastAnswered.current}
          returnTo={looked ? index : undefined}
          onOpen={(at) => {
            setRandom(null);
            setIndex(at);
            setCrossOutMode(false);
            setLooked(true);
            openLook(true);
          }}
          onKeepGoing={(at) => {
            setFinished(false);
            setLooked(false);
            goTo(at);
          }}
          onStartOver={memory?.startOver}
          onFix={onFix}
          onTryAgain={() => {
            setAgain(questions.filter((_, i) => graded[i]?.correct === false));
            window.scrollTo?.({ top: 0, behavior: "instant" });
          }}
          nextSkill={nextSkill}
          after={
            noneLeft
              ? after
              : {
                  label: "Keep going",
                  go: () => {
                    setFinished(false);
                    setLooked(false);
                    drawTo(questions.length, level);
                  },
                }
          }
          onExit={onExit}
        />
      </PlayerFrame>
    );
  }

  const hasLeft = Boolean(question.passage || question.assets?.length);
  const answered = isAnswered(answer);

  const isMath = question.section === "math";
  const mark = (list: HighlightRecord[]) => setHighlights(update(highlights, index, list));

  return (
    <TestFrame
      title={title}
      section={question.section}
      single={single}
      seconds={seconds[index]}
      about={[
        mixed ? result && topic?.skill : question.domain,
        random ? `Random ${random.level}` : DIFFICULTY[question.difficulty],
      ]
        .filter(Boolean)
        .join(" · ")}
      index={index}
      items={questions.map((q, i) => ({
        id: q.id,
        number: i + 1,
        answered: isAnswered(answers[i]),
        flagged: bookmarked[i],
        result: graded[i] && (graded[i].correct ? "correct" : "incorrect"),
        level: byLevel ? q.difficulty : undefined,
      }))}
      finishLabel={finishLabel}
      pillRef={pillRef}
      mainRef={mainRef}
      mainLabel={questionName}
      calculatorOpen={calculatorOpen}
      referenceOpen={referenceOpen}
      highlighting={question.passage && !isMath ? highlighting : undefined}
      dock={dockHeight([calculatorPlace, referencePlace])}
      onToggleHighlighting={() => setHighlighting(!highlighting)}
      onToggleCalculator={() => {
        setCalculatorOpen(!calculatorOpen);
        setTopPanel("calculator");
      }}
      onToggleReference={() => {
        setReferenceOpen(!referenceOpen);
        setTopPanel("reference");
      }}
      onRandom={(level) => {
        goRandom(level);
        pillRef.current?.focus();
      }}
      nextLevel={
        left && {
          value: level,
          left,
          onChange: (to) => {
            setWanted(to);
            pillRef.current?.focus();
            const untouched = isLast && !looking && !result && !answered && !bookmarked[index];
            if (to && untouched && question.difficulty !== to) drawTo(index, to);
          },
        }
      }
      onSelect={(at) => {
        setRandom(null);
        goTo(at);
        pillRef.current?.focus();
      }}
      onFinish={toResults}
      onExit={leave}
      help={inBar}
      lessonOpen={lessonSlug ? lessonOpen : undefined}
      onToggleLesson={() => setLessonOpen(!lessonOpen)}
      actions={
        <>
          {stuck && (
            <p className="a-test-stuck" role="alert">
              The next question didn't load. Check your internet, then try again.
            </p>
          )}
          {/* In the place of Check while there is nothing to check, so a phone's bar never holds four buttons */}
          {looking && !isLast && (result || !answered) ? (
            <button type="button" className="a-test-btn" aria-label="Back to results" onClick={backToResults}>
              Results
            </button>
          ) : !result && (
            <button type="button" className={single ? "a-test-btn a-test-btn-main" : "a-test-btn"} onClick={check} disabled={!answered}>
              Check
            </button>
          )}
          {(random || index > 0) && (
            <button type="button" className="a-test-btn a-test-btn-main" onClick={back}>
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back</span>
            </button>
          )}
          {(!single || result) && (
            <button
              type="button"
              className="a-test-btn a-test-btn-main"
              aria-label={random && !atEnd ? "Next random question" : undefined}
              aria-busy={waiting || undefined}
              onClick={next}
            >
              {single || atEnd ? finishLabel : "Next"}
            </button>
          )}
        </>
      }
    >
      <p ref={announcementRef} className="sr-only" aria-live="polite" data-testid="question-announcement" />
      <p className="sr-only" role="status">
        {result ? `${resultSentence(question, answer, result.correct)}${result.learned ? " Learned." : ""}` : ""}
      </p>
      <SplitPane
        id={question.id}
        beside={[calculatorPlace, referencePlace, lessonOpen ? lessonPlace : null]}
        leftLabel={isMath ? "Figure" : "Passage"}
        left={
          hasLeft && (
            <PassagePane
              questionId={question.id}
              passage={question.passage}
              assets={question.assets}
              enableHighlights={!isMath && highlighting}
              highlights={highlights[index]}
              onAddHighlight={(incoming) => mark(addOrReplaceHighlight(highlights[index], incoming))}
              onUpdateHighlight={(id, patch) => mark(updateHighlight(highlights[index], id, patch))}
              onDeleteHighlight={(id) => mark(deleteHighlight(highlights[index], id))}
              onZoomAsset={(asset, from) => setZoomed({ asset, from: from ?? null })}
            />
          )
        }
        right={
          <>
            <QuestionStrip
              number={index + 1}
              marked={bookmarked[index]}
              onToggleMark={() => setBookmarked(update(bookmarked, index, !bookmarked[index]))}
              crossOut={question.type === "mcq" && !result ? { on: crossOutMode, onToggle: () => setCrossOutMode(!crossOutMode) } : undefined}
            />

            <div className="a-test-prompt font-reading">
              <MathText text={question.prompt} />
            </div>

            {question.type === "mcq" ? (
              <McqOptions
                questionId={question.id}
                choices={question.choices}
                selectedChoiceId={answer}
                disabled={Boolean(result)}
                crossOutMode={crossOutMode}
                crossedOutChoices={crossedOut[index]}
                onSelect={answerWith}
                onToggleCrossOut={(choice) => {
                  const current = crossedOut[index];
                  const nextList = current.includes(choice) ? current.filter((c) => c !== choice) : [...current, choice];
                  setCrossedOut(update(crossedOut, index, nextList));
                }}
                reveal={result ? { correctId: question.correctAnswer } : undefined}
              />
            ) : (
              <GridInInput
                questionId={question.id}
                value={answer}
                disabled={Boolean(result)}
                onChange={answerWith}
                onEnter={() => answered && !result && check()}
              />
            )}

            {result && (
              <div ref={resultRef} className="a-open" role="group" aria-label="Explanation">
                <Feedback
                  question={question}
                  answer={answer}
                  correct={result.correct}
                  note={result.note}
                  skill={topic?.skill}
                  learned={result.learned && <Learned count={1} total={result.learned} fresh={justLearned === index} />}
                  welcome={welcome && welcomedAt === index && <WelcomeNote words={welcome} />}
                />
              </div>
            )}
            {below}
          </>
        }
      />
      {lessonSlug && lessonOpen && <LessonPanel slug={lessonSlug} beside={lessonPlace !== null} onClose={closeLesson} />}
      <GraphingCalculator
        isOpen={calculatorOpen && isMath}
        state={calculatorState}
        onStateChange={setCalculatorState}
        graph={graphRef}
        onClose={() => setCalculatorOpen(false)}
        onPlace={setCalculatorPlace}
        other={referencePlace}
        onTop={topPanel === "calculator"}
        zIndex={topPanel === "calculator" ? 41 : 40}
        onBringToFront={() => setTopPanel("calculator")}
      />
      <ReferenceSheetModal
        isOpen={referenceOpen && isMath}
        onClose={() => setReferenceOpen(false)}
        onPlace={setReferencePlace}
        other={calculatorPlace}
        onTop={topPanel === "reference"}
        zIndex={topPanel === "reference" ? 41 : 40}
        onBringToFront={() => setTopPanel("reference")}
      />
      <DiagramZoomModal asset={zoomed?.asset ?? null} returnFocusTo={zoomed?.from ?? null} onClose={() => setZoomed(null)} />
    </TestFrame>
  );
}
