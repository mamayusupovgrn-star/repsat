import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { PAGES } from "../src/config/pages";
import { getQuestionBank } from "../src/data/questions";
import { WORD_GAPS } from "../src/data/word-gaps";
import { WORDS } from "../src/data/words";
import { loadActivity } from "../src/progress/activity";
import { addDays } from "../src/progress/dates";
import { addMistakes } from "../src/progress/mistakes";
import { answerWord, loadWords, loadWordGaps, wordsToday } from "../src/progress/words";
import { WORDS_STORAGE_KEY } from "../src/storage/storage-schema";
import { reconcile } from "../src/sync/merge";
import { FULL_TOPICS } from "./full-topics";

const TODAY = "2027-01-14";
const NOW = new Date(2027, 0, 14, 12);
const inDays = (days: number) => new Date(2027, 0, 14 + days, 12);
const names = (now: Date) => wordsToday(now).left.map(([word]) => word);
const first = WORDS.map(([word]) => word);

beforeAll(() => loadWordGaps());
beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the word list", () => {
  it("has 400 different words, each with a short meaning and a sentence that uses it", () => {
    expect(new Set(first).size).toBe(400);
    for (const [word, meaning, sentence] of WORDS) {
      expect(meaning, word).toMatch(/^[A-Z].*[^.]$/);
      expect(meaning.length, word).toBeLessThanOrEqual(70);
      expect(sentence.match(/\*[^*]+\*/g), word).toHaveLength(1);
      expect(sentence.match(/\*(.+)\*/)![1].toLowerCase().slice(0, 4), word).toBe(word.slice(0, 4));
      expect(sentence, word).toMatch(/[.?!]"?$/);
      // The meaning may not give the word itself
      expect(meaning.toLowerCase(), word).not.toContain(word);
    }
    expect(PAGES["/words"][1]).toContain("400 words");
  });

  it("has a sentence with a gap for each word, and three words that don't fit it", () => {
    expect(Object.keys(WORD_GAPS)).toEqual(first);
    for (const [word, [sentence, ...wrong]] of Object.entries(WORD_GAPS)) {
      expect(sentence, word).toMatch(/^[A-Z"][^_]* _[^_]*[.?!]"?$/);
      expect(sentence.toLowerCase(), word).not.toContain(word);
      expect(new Set([word, ...wrong]).size, word).toBe(4);
      // The card tells what the wrong word means, too
      expect(first, word).toEqual(expect.arrayContaining(wrong));
      // "a" or "an" before the gap may not give the word away
      const article = sentence.match(/\b(an?) _/i)?.[1].toLowerCase();
      if (article) for (const choice of [word, ...wrong]) expect(/^(?!uni|ubi|uti)[aeiou]/.test(choice) ? "an" : "a", `${word}: ${choice}`).toBe(article);
    }
  });

  it("knows the questions each word answers", () => {
    const all = [...FULL_TOPICS.flatMap((topic) => topic.questions), ...([1, 2, 3] as const).flatMap((n) => getQuestionBank("rw", n).questions)];
    for (const [word, , , ...ids] of WORDS) {
      for (const id of ids) {
        const question = all.find((q) => q.id === id)!;
        const answer = question.type === "mcq" ? question.choices.find((choice) => choice.id === question.correctAnswer)!.text : "";
        expect(answer.toLowerCase().slice(0, 4), id).toBe(word.slice(0, 4));
      }
    }
  });
});

describe("the words of a day", () => {
  it("are ten, and stay the same ten while they are being done", () => {
    expect(names(NOW)).toEqual(first.slice(0, 10));
    answerWord(first[0], true, NOW);
    answerWord(first[1], false, NOW);
    expect(wordsToday(NOW)).toMatchObject({ done: 2 });
    expect(names(NOW)).toEqual(first.slice(2, 10));
  });

  it("bring a word that wasn't known back the next day, then after 3 and 7 days", () => {
    const word = first[0];
    expect(answerWord(word, false, NOW)).toMatchObject({ right: 0, dueOn: addDays(TODAY, 1) });
    expect(names(inDays(1))[0]).toBe(word);
    expect(answerWord(word, true, inDays(1))).toMatchObject({ right: 1, dueOn: addDays(TODAY, 4) });
    expect(names(inDays(3))).not.toContain(word);
    expect(answerWord(word, true, inDays(4))).toMatchObject({ right: 2, dueOn: addDays(TODAY, 11) });
    expect(answerWord(word, true, inDays(11))).toMatchObject({ right: 3 });
    expect(names(inDays(300))).not.toContain(word);
    // Missed on the way, it starts again
    answerWord(first[1], false, NOW);
    answerWord(first[1], true, inDays(1));
    expect(answerWord(first[1], false, inDays(4))).toMatchObject({ right: 0, dueOn: addDays(TODAY, 5) });
  });

  it("ask about a word that comes back, each time against another word", () => {
    const word = first[0];
    expect(wordsToday(NOW).gaps).toEqual({});
    answerWord(word, false, NOW);
    let last = "";
    for (const day of [1, 2, 5, 12]) {
      const { gaps } = wordsToday(inDays(day));
      expect(Object.keys(gaps)).toEqual([word]);
      expect(gaps[word].sentence).toBe(WORD_GAPS[word][0]);
      expect(WORD_GAPS[word].slice(1)).toContain(gaps[word].wrong);
      expect(gaps[word].wrong).not.toBe(last);
      last = gaps[word].wrong;
      answerWord(word, day > 1, inDays(day));
    }
  });

  it("don't bring back a word that was known at first sight", () => {
    expect(answerWord(first[0], true, NOW)).toMatchObject({ right: 3 });
    expect(names(inDays(30))).not.toContain(first[0]);
  });

  it("start with the words of questions that were missed", () => {
    const missed = WORDS.filter(([, , , id]) => id).at(-1)!;
    addMistakes([missed[3]!], TODAY);
    expect(names(NOW)).toEqual([missed[0], ...first.slice(0, 9)]);
  });

  it("go on with the new words for someone who had learned them all", () => {
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(Object.fromEntries(first.slice(0, 240).map((name) => [name, { right: 3, dueOn: "2027-01-01", at: 5 }]))));
    expect(names(NOW)).toEqual(first.slice(240, 250));
    expect(wordsToday(NOW)).toMatchObject({ done: 0, learned: 240 });
  });

  it("survive a broken save", () => {
    localStorage.setItem(WORDS_STORAGE_KEY, "[1]");
    expect(loadWords()).toEqual({});
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify({ [first[0]]: { right: 9 }, [first[1]]: { right: 1, dueOn: TODAY, at: 5 } }));
    expect(Object.keys(loadWords())).toEqual([first[1]]);
  });

  it("follow the student: the newer answer to each word wins", () => {
    const entry = (right: number, at: number) => ({ right, dueOn: TODAY, at });
    const bundle = (words: object) => ({ [WORDS_STORAGE_KEY]: JSON.stringify(words) });
    const merged = reconcile({ local: bundle({ a: entry(1, 5), b: entry(0, 1) }), remote: bundle({ b: entry(2, 9), c: entry(3, 2) }), base: {}, forced: [] });
    expect(JSON.parse(merged[WORDS_STORAGE_KEY]!)).toEqual({ a: entry(1, 5), b: entry(2, 9), c: entry(3, 2) });
  });
});

const show = (path: string) => {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const wait = () => act(() => void vi.advanceTimersByTime(1500));
const word = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("the word page", () => {
  it("shows the word, then its meaning, and goes on with the next one", () => {
    show("/words");
    expect(word()).toBe(first[0]);
    expect(screen.getByText("1 of 10")).toBeInTheDocument();
    expect(screen.getByText(WORDS[0][1]).closest("[aria-hidden=true]")).not.toBeNull();
    press("Show meaning");
    expect(screen.getByText(WORDS[0][1]).closest("[aria-hidden=true]")).toBeNull();
    expect(screen.getByRole("button", { name: "Not yet" })).toHaveFocus();
    press("I knew it");
    expect(screen.getByText("Learned")).toBeInTheDocument();
    // A second press doesn't count for the next word
    press("I knew it");
    wait();
    expect(word()).toBe(first[1]);
    expect(Object.keys(loadWords())).toEqual([first[0]]);
    expect(screen.getByRole("button", { name: "Show meaning" })).toHaveFocus();
    press("Show meaning");
    press("Not yet");
    expect(screen.getByText("Back tomorrow")).toBeInTheDocument();
    wait();
    expect(screen.getByText("3 of 10")).toBeInTheDocument();
  });

  it("takes a wrong press back", () => {
    show("/words");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    press("Show meaning");
    press("I knew it");
    wait();
    press("Undo");
    expect(word()).toBe(first[0]);
    expect(loadWords()).toEqual({});
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("ends with what comes back, the way to the next part and ten more words", () => {
    show("/words");
    for (let i = 0; i < 10; i++) {
      press("Show meaning");
      press(i < 2 ? "Not yet" : "I knew it");
      wait();
    }
    expect(word()).toBe("10 words done");
    const back = screen.getByRole("region", { name: "Back tomorrow" });
    expect(within(back).getAllByRole("listitem").map((item) => item.textContent)).toEqual(WORDS.slice(0, 2).map(([name, meaning]) => name + meaning));
    expect(screen.getByText("You have learned 8 of 400 words.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next: Daily question" })).toHaveAttribute("href", "/daily");
    press("10 more words");
    expect(word()).toBe(first[10]);
    expect(screen.getByText("11 of 20")).toBeInTheDocument();
    // Words aren't questions, so they don't count as them
    expect(loadActivity()).toEqual({});
  });

  const learn = (from: number, to: number, missed: number[]) => {
    for (let i = from; i < to; i++) {
      press("Show meaning");
      press(missed.includes(i) ? "Not yet" : "I knew it");
      wait();
    }
  };

  it("starts the new day's words on a page left open overnight", () => {
    show("/words");
    learn(0, 10, [0, 1]);
    expect(word()).toBe("10 words done");
    vi.setSystemTime(inDays(1));
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(screen.getByRole("button", { name: first[0] })).toBeInTheDocument();
    expect(screen.getByText("1 of 10")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("lets the ten be finished after midnight", () => {
    vi.setSystemTime(new Date(2027, 0, 14, 23, 58));
    show("/words");
    learn(0, 5, [0]);
    vi.setSystemTime(new Date(2027, 0, 15, 0, 5));
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(word()).toBe(first[5]);
    learn(5, 10, [6]);
    expect(word()).toBe("10 words done");
    // The one missed before midnight is due already
    expect(within(screen.getByRole("region", { name: "Back tomorrow" })).getAllByRole("listitem")).toHaveLength(1);
  });

  it("says so when every word is learned, and asks for none on Today", () => {
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(Object.fromEntries(first.map((name) => [name, { right: 3, dueOn: "2027-01-01", at: 5 }]))));
    show("/words");
    expect(word()).toBe("You know all 400 words");
    expect(screen.queryByRole("button", { name: /more word/ })).toBeNull();
    show("/app");
    expect(within(screen.getByRole("region", { name: "Today's practice" })).queryByText("Word cards")).toBeNull();
  });
});

describe("a word that comes back", () => {
  const [word, meaning] = WORDS[0];
  const wrong = () => wordsToday(new Date()).gaps[word].wrong;
  const sentence = () => screen.getByRole("heading", { level: 1 });
  beforeEach(() => {
    answerWord(word, false, inDays(-1));
    show("/words");
  });

  it("asks which of two words fits the sentence, and shows the meaning after the answer", () => {
    expect(sentence()).toHaveAccessibleName(WORD_GAPS[word][0].replace("_", "blank"));
    expect(screen.queryByRole("button", { name: "Show meaning" })).toBeNull();
    expect(screen.queryByText(meaning)).toBeNull();
    expect(screen.getByRole("button", { name: wrong() })).toBeInTheDocument();
    press(word);
    expect(sentence()).toHaveAccessibleName(WORD_GAPS[word][0].replace("_", word));
    expect(screen.getByText(meaning)).toBeInTheDocument();
    expect(screen.getByText("Right. Back in 3 days.")).toBeInTheDocument();
    expect(loadWords()[word]).toMatchObject({ right: 1 });
    expect(screen.getByRole("button", { name: "Next word" })).toHaveFocus();
    // It stays until the student goes on, and the next one is new
    wait();
    press("Next word");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(first[1]);
    expect(screen.getByRole("button", { name: "Show meaning" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("comes back the next day after a wrong answer, and tells what the wrong word means", () => {
    const picked = wrong();
    const means = WORDS.find(([name]) => name === picked)![1];
    press(picked);
    expect(screen.getByText(`You picked ${picked}: ${means[0].toLowerCase()}${means.slice(1)}. Back tomorrow.`)).toBeInTheDocument();
    expect(sentence()).toHaveAccessibleName(WORD_GAPS[word][0].replace("_", word));
    // The other word can't be tried after it
    expect(screen.getByRole("button", { name: word })).toBeDisabled();
    expect(loadWords()[word]).toMatchObject({ right: 0, dueOn: addDays(TODAY, 1) });
  });
});

describe("words in Today's practice", () => {
  const step = () => within(screen.getByRole("region", { name: "Today's practice" })).getAllByRole("listitem")[1];

  it("come before the test, and count as ten", () => {
    show("/app");
    expect(step()).toHaveTextContent(/Word cards10 words$/);
    expect(within(step()).getByRole("link")).toHaveAttribute("href", "/words");
    expect(screen.getByText("0 of 38 done")).toBeInTheDocument();
    for (const name of first.slice(0, 4)) answerWord(name, true, NOW);
    show("/app");
    expect(step()).toHaveTextContent(/Word cards4 of 10$/);
    for (const name of first.slice(4, 12)) answerWord(name, true, NOW);
    show("/app");
    expect(step()).toHaveTextContent(/Word cards \(done\)12 done$/);
    // More than ten don't make the day longer
    expect(screen.getByText("10 of 38 done")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Start a streak" })).toHaveTextContent("One question a day is enough, with one day off a week.");
  });
});

describe("the word cards on Practice", () => {
  const card = () => screen.getByRole("link", { name: /Word cards/ });
  const level = () => Number(card().querySelector<HTMLElement>(".a-bar > span")!.style.getPropertyValue("--pct").replace("%", ""));

  it("tell how many words are learned, and fill with them", () => {
    show("/practice");
    expect(card()).toHaveAccessibleName("Words Word cards 10 a day, 0 of 400 learned");
    const empty = level();
    // Known at first sight is learned, a miss isn't
    for (const name of first.slice(0, 100)) answerWord(name, true, NOW);
    answerWord(first[100], false, NOW);
    show("/practice");
    expect(card()).toHaveAccessibleName("Words Word cards 10 a day, 100 of 400 learned");
    expect(level()).toBeGreaterThan(empty);
  });

  it("don't ask for ten a day once every word is learned", () => {
    for (const name of first) answerWord(name, true, NOW);
    show("/practice");
    expect(card()).toHaveAccessibleName("Words Word cards 400 of 400 learned");
  });

  it("open the words, and closing them goes back to Practice", () => {
    show("/practice");
    fireEvent.click(card());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(first[0]);
    press("Close practice");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Practice");
    show("/words");
    press("Close practice");
    expect(screen.queryByRole("heading", { level: 1, name: "Practice" })).toBeNull();
  });
});
