import { useState } from "react";
import { loadActivity } from "../../progress/activity";
import { loadTopicAnswers } from "../../progress/topic-answers";
import { useSync } from "../../sync/useSync";

function look() {
  let isNew = false;
  let saves = false;
  try {
    isNew = [loadActivity(), loadTopicAnswers()].every((kept) => Object.keys(kept).length === 0);
    localStorage.setItem("repsat:probe", "1");
    localStorage.removeItem("repsat:probe");
    saves = true;
  } catch {
    // storage blocked: nothing is kept, so the line doesn't promise it
  }
  return { isNew, saves };
}

/**
 * The words for a student who came straight to a question, from a search or a link: what the site is. Null for
 * anyone who has practiced here before. Looked up once, as the questions open, before the first answer is kept.
 */
export function useWelcome(): string | null {
  const { signedIn } = useSync();
  const [{ isNew, saves }] = useState(look);
  if (!isNew || signedIn) return null;
  return `${saves ? "Saved. " : ""}Repset is free SAT practice.`;
}

/**
 * Said under the first checked answer, with its result. It used to be a line over the question, which took the
 * question's own space before the student had solved anything.
 */
export function WelcomeNote({ words }: { words: string }) {
  return (
    <p className="a-result-note" role="note">
      {words}
    </p>
  );
}
