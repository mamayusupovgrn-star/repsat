import { WORDS } from "../src/data/words";
import { WORDS_STORAGE_KEY } from "../src/storage/storage-schema";

/** Leaves only questions in Today's practice */
export const knowEveryWord = () =>
  localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(Object.fromEntries(WORDS.map(([word]) => [word, { right: 3, dueOn: "2026-01-01", at: 0 }]))));
