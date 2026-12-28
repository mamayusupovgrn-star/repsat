import type { WORD_GAPS } from "../data/word-gaps";
import { WORDS } from "../data/words";
import { WORDS_STORAGE_KEY } from "../storage/storage-schema";
import { addDays, ISO_DAY, toIsoDay } from "./dates";
import { loadMistakes, NEXT_GAP } from "./mistakes";
import { isLastDays } from "./test-days";

export interface WordEntry {
  /** Times it was known in a row; learned at 3, or when it was known at first sight */
  right: 0 | 1 | 2 | 3;
  dueOn: string;
  /** When it was last answered */
  at: number;
}

export const WORDS_A_DAY = 10;

let wordGaps: typeof WORD_GAPS = {};

/** Downloads the sentences for words that come back. Without them, those words show the same card as new ones. */
export const loadWordGaps = () =>
  import("../data/word-gaps").then(
    (data) => void (wordGaps = data.WORD_GAPS),
    () => {},
  );

/** The answered words */
export function loadWords(): Record<string, WordEntry> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(WORDS_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    const words: Record<string, WordEntry> = {};
    for (const [word, value] of Object.entries(raw as Record<string, Partial<WordEntry> | null>)) {
      const { right, dueOn, at } = value ?? {};
      if ((right === 0 || right === 1 || right === 2 || right === 3) && typeof dueOn === "string" && ISO_DAY.test(dueOn) && typeof at === "number") {
        words[word] = { right, dueOn, at };
      }
    }
    return words;
  } catch {
    return {};
  }
}

/** Saves a word's entry, or takes it out */
export function saveWord(word: string, entry: WordEntry | undefined): void {
  try {
    // JSON leaves out an undefined entry
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify({ ...loadWords(), [word]: entry }));
  } catch {
    // storage full or blocked: the word comes up again
  }
}

export function answerWord(word: string, knew: boolean, now: Date): WordEntry {
  const before = loadWords()[word];
  const right = (!knew ? 0 : before ? Math.min(before.right + 1, 3) : 3) as WordEntry["right"];
  const gap = right === 1 || right === 2 ? NEXT_GAP[right] : 1;
  const entry = { right, dueOn: addDays(toIsoDay(now), gap), at: now.getTime() };
  saveWord(word, entry);
  return entry;
}

/**
 * The words answered today, and the ones left up to the limit: those that come back first, then new ones. In the last
 * days before the SAT, new ones are only for whoever asks for more.
 */
export function wordsToday(now: Date, asked?: number) {
  const today = toIsoDay(now);
  const limit = asked ?? WORDS_A_DAY;
  const saved = loadWords();
  const answered = WORDS.filter(([word]) => saved[word] && toIsoDay(new Date(saved[word].at)) === today);
  const due = WORDS.filter(([word]) => saved[word] && saved[word].right < 3 && saved[word].dueOn <= today).sort(
    ([a], [b]) => saved[a].dueOn.localeCompare(saved[b].dueOn),
  );
  // The gaps of 1, 3 and 7 days are odd, so each time the word stands against another one
  const day = Math.round(Date.parse(today) / 86_400_000);
  const turn = day % 2 ? 2 : (day / 2) % 2;
  const mistakes = loadMistakes();
  const missed = ([, , , ...ids]: (typeof WORDS)[number]) => ids.some((id) => id in mistakes);
  // The words of missed questions before the others
  const fresh = asked === undefined && isLastDays(today) ? [] : WORDS.filter(([word]) => !saved[word]).sort((a, b) => Number(missed(b)) - Number(missed(a)));
  return {
    done: answered.length,
    /** What the words that come back ask */
    gaps: Object.fromEntries(
      due.flatMap(([word]) => {
        const [sentence, ...wrong] = wordGaps[word] ?? [];
        return sentence ? [[word, { sentence, wrong: wrong[turn] }]] : [];
      }),
    ),
    left: [...due, ...fresh].slice(0, Math.max(0, limit - answered.length)),
    /** Answered today without knowing them */
    again: answered.filter(([word]) => saved[word].right === 0),
    learned: WORDS.filter(([word]) => saved[word]?.right === 3).length,
  };
}
