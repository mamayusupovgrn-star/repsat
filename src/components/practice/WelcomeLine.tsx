import { useState } from "react";
import { X } from "lucide-react";
import { loadActivity } from "../../progress/activity";
import { loadTopicAnswers } from "../../progress/topic-answers";
import { useSync } from "../../sync/useSync";
import { BrandMark } from "../app/BrandMark";

/** For this visit only: until the first answer, a later one may say it again */
const CLOSED_KEY = "repsat:v1:welcome-closed";

function look() {
  let isNew = false;
  let saves = false;
  try {
    isNew = !sessionStorage.getItem(CLOSED_KEY) && [loadActivity(), loadTopicAnswers()].every((kept) => Object.keys(kept).length === 0);
    localStorage.setItem("repsat:probe", "1");
    localStorage.removeItem("repsat:probe");
    saves = true;
  } catch {
    // storage blocked: nothing is kept, so the line doesn't promise it
  }
  return { isNew, saves };
}

/** Says what the site is to a student who came straight to a question, from a search or a link. It leaves with the first answer. */
export function WelcomeLine({ answered }: { answered: boolean }) {
  const { signedIn } = useSync();
  const [{ isNew, saves }] = useState(look);
  const [gone, setGone] = useState(false);
  // Once gone it stays gone, also when the student goes back to that answer
  if (answered && !gone) setGone(true);
  if (!isNew || signedIn) return null;

  const close = () => {
    setGone(true);
    try {
      sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {
      // storage blocked: the next question set says it again
    }
  };
  return (
    <div className="a-welcome" role="note" aria-hidden={gone || undefined} inert={gone}>
      <div>
        <p>
          <BrandMark size={18} />
          <span>
            <b>Repset</b> Free SAT practice.{saves && " Your answers are saved."}
          </span>
          <button type="button" className="a-icon-btn" aria-label="Close" onClick={close}>
            <X size={16} aria-hidden="true" />
          </button>
        </p>
      </div>
    </div>
  );
}
