import { useState } from "react";
import {
  daysUntilTestDate,
  loadTestDate,
  saveTestDate,
} from "../../storage/storage-service";

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "38 days to your SAT": the student's own test date, kept in this browser only. */
export function TestDateCountdown() {
  const [testDate, setTestDate] = useState<string | null>(loadTestDate);
  const [editing, setEditing] = useState(false);

  const now = new Date();
  const days = testDate === null ? null : daysUntilTestDate(testDate, now);
  const hasUpcomingDate = days !== null && days >= 0;

  if (hasUpcomingDate && !editing) {
    return (
      <div className="h-countdown">
        <p className="h-countdown-line" aria-live="polite">
          {days === 0 ? (
            <>Your SAT is today. Good luck.</>
          ) : (
            <>
              <span className="h-countdown-num">{days}</span>{" "}
              {days === 1 ? "day" : "days"} to your SAT
            </>
          )}
        </p>
        <button
          type="button"
          className="h-countdown-action h-link"
          onClick={() => setEditing(true)}
        >
          Change date
        </button>
      </div>
    );
  }

  return (
    <div className="h-countdown">
      <label htmlFor="sat-date" className="h-countdown-label">
        When is your SAT?
      </label>
      <input
        id="sat-date"
        type="date"
        className="ui-input-well h-countdown-input"
        min={toIsoDate(now)}
        defaultValue={hasUpcomingDate ? (testDate ?? "") : ""}
        autoFocus={editing}
        onChange={(event) => {
          const value = event.target.value;
          // Chrome reports half-typed years ("0002-…"); only an upcoming date counts.
          if (value.length !== 10 || daysUntilTestDate(value, new Date()) < 0) return;
          saveTestDate(value);
          setTestDate(value);
          setEditing(false);
        }}
      />
      {editing && hasUpcomingDate && (
        <button
          type="button"
          className="h-countdown-action h-link"
          onClick={() => setEditing(false)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
