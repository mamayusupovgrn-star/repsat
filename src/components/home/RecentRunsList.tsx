import { useState, ViewTransition } from "react";
import { Link } from "react-router";
import type { TestEntry } from "../../progress/test-list";
import { savedToAccount } from "../../sync/status";
import { useSync } from "../../sync/useSync";
import { Liquid } from "../app/Liquid";

/** Shown until the rest are asked for */
const FIRST = 3;
/** Still open after a look at an older test */
const OPEN_KEY = "repsat:v1:all-tests";

function wasOpen(): boolean {
  try {
    return sessionStorage.getItem(OPEN_KEY) !== null;
  } catch {
    return false;
  }
}

export interface RecentRunsListProps {
  tests: TestEntry[];
  onRequestClear: () => void;
}

function formatSavedDate(epochMs: number): string {
  const date = new Date(epochMs);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: thisYear ? undefined : "numeric" });
}

/** Finished tests, newest first: the result as a small tank, and the whole row opens its review */
export function RecentRunsList({ tests, onRequestClear }: RecentRunsListProps) {
  const signedIn = savedToAccount(useSync());
  const [all, setAll] = useState(wasOpen);
  const toggle = () => {
    setAll(!all);
    try {
      if (all) sessionStorage.removeItem(OPEN_KEY);
      else sessionStorage.setItem(OPEN_KEY, "1");
    } catch {
      // storage blocked: the list closes again
    }
  };
  if (tests.length === 0) return null;

  return (
    <section aria-labelledby="recent-runs-heading" className="a-card">
      <div className="a-card-head">
        <h2 id="recent-runs-heading" className="a-h2">
          Tests
        </h2>
        {tests.length > FIRST && (
          <button type="button" className="a-link" aria-expanded={all} onClick={toggle}>
            {all ? "Show fewer" : `See all ${tests.length}`}
          </button>
        )}
      </div>
      <ul className="m-list">
        {(all ? tests : tests.slice(0, FIRST)).map((test) => {
          const date = formatSavedDate(test.atEpochMs);
          return (
            <li key={test.id} className="m-row">
              <span className="m-tank a-num">
                <Liquid level={test.level} />
                <ViewTransition name={`score-${test.id}`} share="auto" default="none">
                  <span>{test.score ?? (test.correct === null ? "–" : `${Math.round((test.correct / test.total) * 100)}%`)}</span>
                </ViewTransition>
              </span>
              <div className="m-body">
                <Link to={test.url} state={{ goBack: true }} className="m-text" aria-label={`Review ${test.title}, ${date}`}>
                  {test.title}
                </Link>
                <p className="a-sub a-num">
                  {date} · {test.timingMode === "timed" ? "Timed" : "Untimed"} · {Math.max(1, Math.round(test.seconds / 60))} min ·{" "}
                  {test.correct === null ? `Not finished · ${test.answered} of ${test.total} answered` : `${test.correct} of ${test.total} right`}
                </p>
              </div>
              <span className="a-chev" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
      <div className="a-card-head a-tests-foot">
        <p className="a-sub">{signedIn ? "Saved to your account." : "Saved only in this browser on this device."}</p>
        <button type="button" onClick={onRequestClear} className="rs-link rs-link-danger">
          Clear History
        </button>
      </div>
    </section>
  );
}
