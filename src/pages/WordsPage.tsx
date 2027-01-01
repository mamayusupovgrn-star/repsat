import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Liquid } from "../components/app/Liquid";
import { useToday } from "../components/app/useToday";
import { usePageMeta } from "../components/app/usePageMeta";
import { PlayerFrame } from "../components/practice/PracticePlayer";
import { PAGES } from "../config/pages";
import { WORDS } from "../data/words";
import { toIsoDay } from "../progress/dates";
import { partAfter } from "../progress/day-plan";
import { answerWord, loadWords, saveWord, WORDS_A_DAY, wordsToday, type WordEntry } from "../progress/words";

/** Long enough to see the card fill */
const FILL_MS = 1100;
const LEVEL = { word: 0, meaning: 1, known: 1, later: -0.1 };

const readDay = () => ({ ...wordsToday(new Date()), after: partAfter("words") });

const NOTES = ["Back tomorrow", "Back in 3 days", "Back in 7 days", "Learned"];

/** A word that comes back: which of two words fits the sentence? The right one grows over the other. */
function WordGap({
  word,
  meaning,
  gap,
  focus,
  onAnswer,
  next,
  onNext,
}: {
  word: string;
  meaning: string;
  gap: { sentence: string; wrong: string };
  /** Whether the first button takes the focus, as after another card */
  focus: boolean;
  /** Saves the answer and returns when the word comes back */
  onAnswer: (right: boolean) => string;
  next: string;
  onNext: () => void;
}) {
  // Read once, so the two don't change places
  const [choices] = useState(() => (Math.random() < 0.5 ? [word, gap.wrong] : [gap.wrong, word]));
  const [note, setNote] = useState("");
  const main = useRef<HTMLButtonElement>(null);
  const moved = useRef(focus);
  useEffect(() => {
    if (moved.current) main.current?.focus();
  }, [note]);

  const pick = (choice: string) => {
    moved.current = true;
    const back = onAnswer(choice === word);
    const means = WORDS.find(([name]) => name === choice)![1];
    setNote(choice === word ? `Right. ${back}.` : `You picked ${choice}: ${means[0].toLowerCase()}${means.slice(1)}. ${back}.`);
  };
  const [before, rest] = gap.sentence.split("_");
  // A comma stays on the gap's line
  const mark = rest.match(/^\S*/)![0];
  return (
    <>
      <h1 id="gap" className="wd-sentence">
        {/* One box, so the sentence runs on around its gap */}
        <span>
          {before}
          <span className="wd-slot-line">
            {!note && <span className="sr-only">blank</span>}
            {/* As wide as the longer word, so it doesn't give the right one away */}
            <span className="wd-slot" data-filled={note !== ""}>
              <span aria-hidden={!note}>{word}</span>
              <span aria-hidden="true">{gap.wrong}</span>
            </span>
            {mark}
          </span>
          {rest.slice(mark.length)}
        </span>
      </h1>
      <div className="wd-duo" data-done={note !== ""}>
        {choices.map((choice, i) => (
          <button
            key={choice}
            ref={!note && i === 0 ? main : undefined}
            type="button"
            data-right={choice === word}
            aria-describedby={i === 0 ? "gap" : undefined}
            disabled={note !== ""}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <div className="wd-end">
        {note && (
          <>
            <div id="gap-answer">
              <p>{meaning}</p>
              <p>{note}</p>
            </div>
            <button ref={main} type="button" className="a-btn a-btn-primary" aria-describedby="gap-answer" onClick={onNext}>
              {next}
            </button>
          </>
        )}
      </div>
    </>
  );
}

/** The day's words, one card at a time. The meaning comes up with the liquid, and a word that was known fills the card. */
export function WordsPage() {
  usePageMeta(...PAGES["/words"]);
  const navigate = useNavigate();
  const { state } = useLocation();
  // Read once: answering must not change the words on the way
  const [day, setDay] = useState(readDay);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<keyof typeof LEVEL>("word");
  const [note, setNote] = useState("");
  const [last, setLast] = useState<{ word: string; before: WordEntry | undefined }>();
  const main = useRef<HTMLButtonElement>(null);

  const start = (words: typeof day) => {
    setDay(words);
    setIndex(0);
    setLast(undefined);
  };
  // A page left open at its end shows the new day's words. Whoever is in the middle can finish.
  const today = useToday();
  const [shownOn, setShownOn] = useState(today);
  if (shownOn !== today) {
    setShownOn(today);
    if (index >= day.left.length) start(readDay());
  }

  const moved = useRef(false);

  // The pressed button goes away: the next one takes the focus, and reads the word or its meaning
  useEffect(() => {
    if (moved.current) main.current?.focus();
  }, [index, phase]);

  useEffect(() => {
    if (phase !== "known" && phase !== "later") return;
    const timer = setTimeout(() => {
      setIndex((i) => i + 1);
      setPhase("word");
    }, FILL_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const show = () => {
    moved.current = true;
    setPhase("meaning");
  };
  const answer = (word: string, knew: boolean) => {
    if (phase !== "meaning") return;
    setLast({ word, before: loadWords()[word] });
    const { right } = answerWord(word, knew, new Date());
    setNote(NOTES[right]);
    setPhase(knew ? "known" : "later");
  };
  const undo = last && phase === "word" && (
    <button
      type="button"
      className="a-link wd-undo"
      onClick={() => {
        saveWord(last.word, last.before);
        setLast(undefined);
        setIndex(index - 1);
      }}
    >
      Undo
    </button>
  );
  const list = (
    <Link to="/words/list" className="a-link">
      All words
    </Link>
  );
  // Back to where the cards were opened
  const exit = () => navigate(state?.from ?? "/app");

  if (index >= day.left.length) {
    const now = new Date();
    const saved = loadWords();
    const done = day.done + day.left.length;
    // One missed before midnight is due already
    const again = [...day.again, ...day.left].filter(([word]) => saved[word]?.right === 0 && saved[word].dueOn > toIsoDay(now));
    const { done: doneToday, learned } = wordsToday(now);
    const more = wordsToday(now, doneToday + WORDS_A_DAY);
    return (
      <PlayerFrame title="Word cards" onExit={exit}>
        <section className="a-summary" aria-labelledby="words-done">
          <h1 id="words-done" className="a-h1">
            {learned === WORDS.length ? `You know all ${WORDS.length} words` : done > 0 ? `${done} ${done === 1 ? "word" : "words"} done` : "No words for today"}
          </h1>
          {learned < WORDS.length && <p className="a-lede">{`You have learned ${learned} of ${WORDS.length} words.`}</p>}
          {again.length > 0 && (
            <section className="wd-again" aria-labelledby="words-again">
              <h2 id="words-again" className="a-h2">
                Back tomorrow
              </h2>
              <ul className="a-list">
                {again.map(([word, meaning]) => (
                  <li key={word}>
                    <strong>{word}</strong>
                    <span>{meaning}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="wd-actions">
            <Link to={day.after.to} className="a-btn a-btn-primary">
              {day.after.label}
            </Link>
            {more.left.length > 0 && (
              <button
                type="button"
                className="a-btn a-btn-ghost"
                onClick={() => {
                  moved.current = true;
                  start({ ...more, after: day.after });
                }}
              >
                {`${more.left.length} more ${more.left.length === 1 ? "word" : "words"}`}
              </button>
            )}
            {list}
          </div>
          {undo}
        </section>
      </PlayerFrame>
    );
  }

  const top = (
    <div className="wd-top">
      <p className="a-sub a-num">{`${day.done + index + 1} of ${day.done + day.left.length}`}</p>
      {list}
    </div>
  );
  const [word, meaning, sentence] = day.left[index];
  const [before, used, after] = sentence.split("*");
  const gap = day.gaps[word];
  if (gap) {
    return (
      <PlayerFrame title="Word cards" onExit={exit}>
        <div className="wd">
          {top}
          <WordGap
            key={word}
            word={word}
            meaning={meaning}
            gap={gap}
            focus={moved.current}
            onAnswer={(right) => {
              moved.current = true;
              setLast(undefined);
              return NOTES[answerWord(word, right, new Date()).right];
            }}
            next={index + 1 < day.left.length ? "Next word" : "Finish"}
            onNext={() => setIndex(index + 1)}
          />
        </div>
      </PlayerFrame>
    );
  }
  return (
    <PlayerFrame title="Word cards" onExit={exit}>
      <div className="wd">
        {top}
        {/* A press anywhere on the card does what its button does */}
        <div className="wd-card a-deep" data-phase={phase} onClick={phase === "word" ? show : undefined}>
          <Liquid level={LEVEL[phase]} />
          <h1 key={index} id="word">
            {word}
          </h1>
          <div id="meaning" className="wd-meaning" aria-hidden={phase !== "meaning"}>
            <p>{meaning}</p>
            <p>
              {before}
              <strong>{used}</strong>
              {after}
            </p>
          </div>
          <p className="wd-note" aria-live="polite">
            {phase === "known" || phase === "later" ? note : ""}
          </p>
        </div>
        <div className="wd-actions">
          {phase === "word" ? (
            <button key={`show ${index}`} ref={main} type="button" className="a-btn a-btn-primary" aria-describedby="word" onClick={show}>
              Show meaning
            </button>
          ) : (
            <>
              <button ref={main} type="button" className="a-btn a-btn-ghost" aria-describedby="meaning" onClick={() => answer(word, false)}>
                Not yet
              </button>
              <button type="button" className="a-btn a-btn-primary" onClick={() => answer(word, true)}>
                I knew it
              </button>
            </>
          )}
        </div>
        {undo}
      </div>
    </PlayerFrame>
  );
}
