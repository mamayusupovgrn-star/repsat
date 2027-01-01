import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router";
import { useInBrowser } from "../components/app/useInBrowser";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { WORDS } from "../data/words";
import { loadWords, WORDS_A_DAY } from "../progress/words";

type Word = (typeof WORDS)[number];

const SORTED = [...WORDS].sort(([a], [b]) => (a < b ? -1 : 1));
const letterOf = ([word]: Word) => word[0].toUpperCase();
const LETTERS = [...new Set(SORTED.map(letterOf))];
const sectionId = (letter: string) => `words-${letter.toLowerCase()}`;

/** The words that start with the text, then those that have it in another form or in their meaning */
function findWords(text: string): Word[] {
  const starts = SORTED.filter(([word]) => word.startsWith(text));
  const others = SORTED.filter(([word, meaning, sentence]) => {
    const used = sentence.split("*")[1].toLowerCase();
    return !word.startsWith(text) && (used.startsWith(text) || ` ${meaning.toLowerCase()}`.includes(` ${text}`));
  });
  return [...starts, ...others];
}

function Rows({ words, learned }: { words: Word[]; learned: (word: string) => boolean }) {
  return (
    <dl className="wl-rows">
      {words.map(([word, meaning, sentence]) => {
        const [before, used, after] = sentence.split("*");
        return (
          <div key={word}>
            <dt>
              {word}
              {learned(word) && <span className="wl-learned">Learned</span>}
            </dt>
            <dd>{meaning}</dd>
            <dd className="font-reading">
              {before}
              <strong>{used}</strong>
              {after}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** /words/list: every word with its meaning and sentence, to look up or read through */
export function WordListPage() {
  usePageMeta(...PAGES["/words/list"]);
  const saved = useInBrowser() ? loadWords() : {};
  const learned = (word: string) => saved[word]?.right === 3;
  const [text, setText] = useState("");
  const [letter, setLetter] = useState(LETTERS[0]);
  const input = useRef<HTMLInputElement>(null);
  const strip = useRef<HTMLElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  // What was typed before the app was here
  useEffect(() => setText(input.current!.value), []);

  const query = text.trim().toLowerCase();
  const found = query ? findWords(query) : undefined;

  // The letter being read. The list is gone while searching, so its sections are new after it
  const searching = query !== "";
  useEffect(() => {
    if (searching || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setLetter(entry.target.querySelector("h2")!.textContent!);
      },
      // A line under the letters
      { rootMargin: "-200px 0px -70% 0px" },
    );
    for (const one of LETTERS) watch.observe(document.getElementById(sectionId(one))!);
    return () => watch.disconnect();
  }, [searching]);

  // On a phone the letters are wider than the screen
  useEffect(() => {
    const link = strip.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (link) strip.current!.scrollLeft = link.offsetLeft - (strip.current!.clientWidth - link.offsetWidth) / 2;
  }, [letter, searching]);

  const goTo = (event: MouseEvent, to: string) => {
    event.preventDefault();
    const section = document.getElementById(sectionId(to))!;
    // At once: the site's smooth scrolling would run through hundreds of words
    section.scrollIntoView({ behavior: "instant" });
    section.querySelector("h2")!.focus({ preventScroll: true });
  };

  return (
    <div className="a-page wl">
      <header className="a-scene">
        <h1 className="a-h1">{WORDS.length} SAT words</h1>
        <p className="a-lede">Each with a short meaning and a sentence.</p>
        <Link to="/words" state={{ from: "/words/list" }} className="a-btn a-btn-primary">
          Learn {WORDS_A_DAY} a day
        </Link>
      </header>
      <div className="wl-bar">
        <input
          ref={input}
          type="search"
          className="rs-input"
          aria-label="Find a word"
          placeholder="Find a word"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onInput={(event) => {
            setText(event.currentTarget.value);
            // The results start under the bar, however far down the list was
            const bar = event.currentTarget.parentElement!;
            const start = status.current!;
            if (start.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) start.scrollIntoView({ behavior: "instant" });
          }}
        />
        {!found && (
          <nav ref={strip} aria-label="Letters" className="wl-letters">
            {LETTERS.map((one) => (
              <a key={one} href={`#${sectionId(one)}`} aria-current={one === letter ? "true" : undefined} onClick={(event) => goTo(event, one)}>
                {one}
              </a>
            ))}
          </nav>
        )}
      </div>
      <p ref={status} role="status" className="a-sub wl-status">
        {found && (found.length > 0 ? `${found.length} ${found.length === 1 ? "word" : "words"}` : `No word matches “${text.trim()}”.`)}
      </p>
      {/* One box for both, so the results don't come in like a new page */}
      <div>
        {found ? (
          <Rows words={found} learned={learned} />
        ) : (
          LETTERS.map((one) => (
            <section key={one} id={sectionId(one)} aria-labelledby={`${sectionId(one)}-name`}>
              <h2 id={`${sectionId(one)}-name`} tabIndex={-1}>
                {one}
              </h2>
              <Rows words={SORTED.filter((word) => letterOf(word) === one)} learned={learned} />
            </section>
          ))
        )}
      </div>
    </div>
  );
}
