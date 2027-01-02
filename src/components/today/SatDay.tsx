import { useState } from "react";
import { Link } from "react-router";
import { isSatOver, isWeekendSat, loadSatDays, saveSatDays, type SatMoment } from "../../progress/sat-days";
import { Row } from "../app/Row";

/** From College Board's own pages, linked under the list; checked 2026-12-27 */
const WEEKEND = {
  url: "https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-bring",
  items: [
    { id: "device", title: "Charged device with Bluebook", note: "With exam setup done in the app" },
    { id: "ticket", title: "Admission ticket", note: "You get it from exam setup in Bluebook" },
    { id: "id", title: "Photo ID", note: "A physical one, not on your phone" },
    { id: "pencil", title: "Pencil or pen", note: "Scratch paper is given to you" },
  ],
};
const SCHOOL_DAY = {
  url: "https://satsuite.collegeboard.org/in-school-assessments/what-to-bring",
  items: [
    WEEKEND.items[0],
    { id: "id", title: "Photo ID", note: "Only if you test away from your own school" },
    WEEKEND.items[3],
  ],
};

function PackingList({ testDate, list }: { testDate: string; list: typeof WEEKEND }) {
  const [packed, setPacked] = useState(() => loadSatDays(testDate).packed);
  const toggle = (id: string) => {
    const next = packed.includes(id) ? packed.filter((other) => other !== id) : [...packed, id];
    setPacked(next);
    saveSatDays(testDate, { packed: next });
  };
  return (
    <section className="a-card" role="group" aria-labelledby="pack-title">
      <h2 id="pack-title" className="a-h2">
        Pack tonight
      </h2>
      <ul className="a-list">
        {list.items.map(({ id, title, note }) => (
          <li key={id} data-done={packed.includes(id)}>
            <label className="a-row">
              <input type="checkbox" className="a-check" checked={packed.includes(id)} onChange={() => toggle(id)} />
              <span className="a-row-text">
                {title}
                <small>{note}</small>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <a href={list.url} target="_blank" rel="noopener noreferrer" className="a-link">
        See College Board&apos;s full list
      </a>
    </section>
  );
}

/** The day before: with no mistakes to review, the daily question is the light thing to do */
function lightReview({ left, done }: SatDayProps["reviews"], dailyDone: boolean) {
  const daily = left === 0 && done === 0;
  return { daily, ready: daily ? dailyDone : left === 0 };
}

/** How full the page's liquid is on these days: as far as the light review is done, and full on the day itself */
export function satLevel({ moment, reviews, dailyDone, finished }: Pick<SatDayProps, "moment" | "reviews" | "dailyDone" | "finished">): number {
  if (moment === "test") return 1;
  if (moment === "after") return finished ? 1 : 0;
  return lightReview(reviews, dailyDone).ready ? 1 : reviews.done / Math.max(1, reviews.left + reviews.done);
}

export interface SatDayProps {
  moment: SatMoment;
  testDate: string;
  now: Date;
  /** Today's few reviews: still to do, and done */
  reviews: { left: number; done: number };
  dailyDone: boolean;
  /** Has answered anything on RepSAT */
  practiced: boolean;
  /** "I'm finished for now" was pressed just now */
  finished: boolean;
  onFinish: () => void;
  onNewDate: () => void;
  /** Back to the usual plan */
  onGoOn: () => void;
}

/** Today on the days around the SAT: a light review and a packing list, then good luck, then well done */
export function SatDay({ moment, testDate, now, reviews, dailyDone, practiced, finished, onFinish, onNewDate, onGoOn }: SatDayProps) {
  const weekend = isWeekendSat(testDate);

  if (moment === "test") {
    const isOver = isSatOver(testDate, now);
    return (
      <>
        <section className="a-next a-luck" aria-labelledby="next-title">
          <div>
            <p className="a-sub">{isOver ? "Your SAT is behind you" : "Your SAT is today"}</p>
            <h2 id="next-title" className="a-panel-title">
              {isOver ? "Well done" : "Good luck"}
            </h2>
            {isOver ? (
              <p className="a-sub">Rest today.{weekend && " Most scores come in 2 to 4 weeks."}</p>
            ) : (
              <p className="a-sub">Nothing to do here.{practiced && " You've put in the practice."}</p>
            )}
          </div>
        </section>
        <ul className="a-list">
          <li>
            <Row title="Practice anyway" to="/practice" />
          </li>
        </ul>
      </>
    );
  }

  if (moment === "after") {
    return (
      <>
        <section className="a-next" aria-labelledby="next-title">
          <div>
            <p className="a-sub">Your SAT is behind you</p>
            <h2 id="next-title" className="a-panel-title">
              {finished ? "Enjoy the break" : "Well done"}
            </h2>
            {finished ? (
              <p className="a-sub">Your progress stays here for when you want it.</p>
            ) : (
              weekend && <p className="a-sub">Most scores come in 2 to 4 weeks.</p>
            )}
          </div>
          {!finished && (
            <div className="a-due-actions">
              <button type="button" className="a-btn a-btn-primary" onClick={onNewDate}>
                Set a new date
              </button>
              <button type="button" className="a-btn a-btn-ghost" onClick={onFinish}>
                I&apos;m finished for now
              </button>
            </div>
          )}
        </section>
        <ul className="a-list">
          <li>
            <Row title="Keep practicing" onClick={onGoOn} />
          </li>
        </ul>
      </>
    );
  }

  const { left } = reviews;
  const { daily, ready } = lightReview(reviews, dailyDone);
  return (
    <>
      <section className="a-next" aria-labelledby="next-title">
        <div>
          <p className="a-sub">Your SAT is tomorrow</p>
          <h2 id="next-title" className="a-panel-title">
            {ready ? "You're ready" : "A light review"}
          </h2>
          <p className="a-sub a-num">
            {ready
              ? "That's enough for today. Rest well tonight."
              : `${daily || left === 1 ? "One question" : `${left} questions`}, then rest`}
          </p>
        </div>
        {!ready && (
          <Link to={daily ? "/daily" : "/mistakes/review?today=1"} className="a-btn a-btn-primary">
            Start <span className="sr-only">a light review</span>
          </Link>
        )}
      </section>
      <PackingList testDate={testDate} list={weekend ? WEEKEND : SCHOOL_DAY} />
    </>
  );
}
