import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { POOL_TOPICS } from "../src/data/pool";
import { computeStreak, loadActivity, recordActivity } from "../src/progress/activity";
import { saveDailyAttempt } from "../src/progress/daily";
import { addMistakes, answerMistake, loadMistakes, reviewMistake, todaysReviews } from "../src/progress/mistakes";
import { satMoment, saveSatDays } from "../src/progress/sat-days";
import { loadTestDate, saveTestDate } from "../src/storage/storage-service";

/** An official weekend date, a Saturday */
const SAT = "2027-03-06";
const ids = POOL_TOPICS[0].questions.slice(0, 12).map(({ id }) => id);
const on = (day: number, hour = 9) => vi.setSystemTime(new Date(2027, 2, day, hour));
const show = (path = "/app") => {
  cleanup();
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const packing = () => screen.getByRole("group", { name: "Pack tonight" });

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  saveTestDate(SAT);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("which day it is", () => {
  it("is the day before, the day itself, or the week after", () => {
    const at = (day: string) => satMoment(SAT, day);
    expect(["2027-03-04", "2027-03-05", "2027-03-06", "2027-03-07", "2027-03-13", "2027-03-14"].map(at)).toEqual([null, "before", "test", "after", "after", null]);
    expect(satMoment(null, SAT)).toBeNull();
  });
});

describe("the day before", () => {
  beforeEach(() => on(5));

  it("offers five reviews and nothing else to do", () => {
    addMistakes(ids, "2027-03-01");
    show();
    const card = screen.getByRole("region", { name: "A light review" });
    expect(card).toHaveTextContent("Your SAT is tomorrow");
    expect(card).toHaveTextContent("5 questions, then rest");
    expect(within(card).getByRole("link", { name: "Start a light review" })).toHaveAttribute("href", "/mistakes/review?today=1");
    for (const gone of ["Today's practice", "Your weakest skills", "Last test"]) expect(screen.queryByRole("region", { name: gone })).toBeNull();
    expect(screen.queryByText(/Set 1/)).toBeNull();
    // The date line asks for no modules either
    expect(screen.queryByText(/modules/)).toBeNull();
    // The number in the bar and the review itself agree
    expect(screen.getByLabelText("5 due")).toBeInTheDocument();
    show("/mistakes/review?today=1");
    expect(screen.getByText(/of 5$/)).toBeInTheDocument();
    show("/mistakes");
    expect(screen.getByText("12 in your queue · 5 is enough today")).toBeInTheDocument();
  });

  it("is ready once they are answered", () => {
    addMistakes(ids.slice(0, 2), "2027-03-01");
    show();
    expect(screen.getByRole("region", { name: "A light review" })).toHaveTextContent("2 questions, then rest");
    ids.slice(0, 2).forEach((id) => answerMistake(id, true, "2027-03-05"));
    show();
    const card = screen.getByRole("region", { name: "You're ready" });
    expect(card).toHaveTextContent("That's enough for today. Rest well tonight.");
    expect(within(card).queryByRole("link")).toBeNull();
  });

  it("offers the daily question when no mistake is due", () => {
    show();
    const card = screen.getByRole("region", { name: "A light review" });
    expect(card).toHaveTextContent("One question, then rest");
    expect(within(card).getByRole("link")).toHaveAttribute("href", "/daily");
    saveDailyAttempt("2027-03-05", { questionId: "RW1-01", answer: "A", correct: true });
    show();
    expect(screen.getByRole("region", { name: "You're ready" })).toBeInTheDocument();
  });

  it("has a packing list that remembers its ticks", () => {
    show();
    expect(within(packing()).getAllByRole("checkbox").map((box) => box.nextElementSibling!.firstChild!.textContent)).toEqual([
      "Charged device with Bluebook",
      "Admission ticket",
      "Photo ID",
      "Pencil or pen",
    ]);
    fireEvent.click(within(packing()).getByRole("checkbox", { name: /Photo ID/ }));
    show();
    expect(within(packing()).getByRole("checkbox", { name: /Photo ID/ })).toBeChecked();
    expect(within(packing()).getByRole("checkbox", { name: /Pencil/ })).not.toBeChecked();
    expect(screen.getByRole("link", { name: /College Board's full list/ })).toHaveAttribute("href", "https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-bring");
  });

  it("asks for no admission ticket on a School Day", () => {
    on(9);
    saveTestDate("2027-03-10");
    show();
    expect(within(packing()).queryByRole("checkbox", { name: /Admission ticket/ })).toBeNull();
    expect(within(packing()).getByRole("checkbox", { name: /Photo ID/ }).closest("label")).toHaveTextContent("Only if you test away from your own school");
  });
});

describe("test day", () => {
  beforeEach(() => on(6, 7));

  it("wishes good luck and asks for nothing", () => {
    addMistakes(ids, "2027-03-01");
    show();
    expect(screen.getByRole("region", { name: "Good luck" })).toHaveTextContent(/^Your SAT is todayGood luckNothing to do here\.$/);
    expect(screen.getByRole("link", { name: "Practice anyway" })).toHaveAttribute("href", "/practice");
    expect(within(screen.getByRole("main")).queryByText(/Daily question|\d+ questions/)).toBeNull();
    expect(screen.queryByLabelText(/ due$/)).toBeNull();
    show("/mistakes");
    expect(screen.getByText("12 in your queue · they can wait today")).toBeInTheDocument();
  });

  it("says well done once the test is over", () => {
    on(6, 12);
    show();
    expect(screen.getByRole("region", { name: "Good luck" })).toBeInTheDocument();
    on(6, 13);
    show();
    expect(screen.queryByText(/Good luck/)).toBeNull();
    expect(screen.getByRole("region", { name: "Well done" })).toHaveTextContent("Your SAT is behind youWell doneRest today. Most scores come in 2 to 4 weeks.");
    expect(screen.getByRole("link", { name: "Practice anyway" })).toBeInTheDocument();
  });

  it("waits longer on a School Day, which can start later", () => {
    saveTestDate("2027-03-10");
    on(10, 14);
    show();
    expect(screen.getByRole("region", { name: "Good luck" })).toBeInTheDocument();
    on(10, 16);
    show();
    expect(screen.getByRole("region", { name: "Well done" })).toHaveTextContent(/Rest today\.$/);
  });

  it("promises no day for a question missed then", () => {
    addMistakes(ids, "2027-03-01");
    expect(reviewMistake(ids[0], false, SAT)).toBe("It comes back later.");
  });

  it("keeps the streak without practice, also after a new date is set", () => {
    for (const day of ["2027-03-03", "2027-03-04", "2027-03-05"]) recordActivity(day, 3);
    show();
    expect(screen.getByRole("region", { name: "3-day streak" })).toHaveTextContent("Resting today keeps your streak.");
    expect(screen.getByText("Saturday, today, test day")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Good luck" })).toHaveTextContent("You've put in the practice.");
    on(7);
    show();
    expect(screen.getByRole("region", { name: "3-day streak" })).toBeInTheDocument();
    saveTestDate("2027-05-01");
    recordActivity("2027-03-07", 1);
    show();
    expect(screen.getByRole("region", { name: "4-day streak" })).toBeInTheDocument();
    // Test day is a rest day by itself. The two after the 7th are one more than a week allows.
    on(10);
    show();
    expect(screen.queryByRole("region", { name: /-day streak$/ })).toBeNull();
    expect(computeStreak(loadActivity(), "2027-03-10")).toMatchObject({ current: 0, longest: 4 });
  });

  it("goes back to the usual plan when the date was wrong", () => {
    addMistakes(ids, "2027-03-01");
    show();
    press("Your SAT is today");
    press("Change date");
    press(/^Sat, May 1/);
    expect(screen.queryByRole("region", { name: "Good luck" })).toBeNull();
    expect(screen.getByRole("region", { name: "Today's practice" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Mistakes ?10 questions/ })).toBeInTheDocument();
  });
});

describe("the week after", () => {
  beforeEach(() => on(7));

  it("says well done, and when scores come for a weekend date", () => {
    show();
    const card = screen.getByRole("region", { name: "Well done" });
    expect(card).toHaveTextContent("Your SAT is behind you");
    expect(card).toHaveTextContent("Most scores come in 2 to 4 weeks.");
    saveTestDate("2027-03-04");
    show();
    expect(screen.getByRole("region", { name: "Well done" })).not.toHaveTextContent("2 to 4 weeks");
  });

  it("opens the dates, and a new one brings the plan back", () => {
    show();
    press("Set a new date");
    expect(screen.getByRole("button", { name: "Set your SAT date" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Set your SAT date" })).toHaveFocus();
    press(/^Sat, May 1/);
    expect(loadTestDate()).toBe("2027-05-01");
    expect(screen.getByRole("region", { name: "Today's practice" })).toBeInTheDocument();
  });

  it("lets a student stop, and asks for nothing more", () => {
    recordActivity("2027-03-05", 3);
    show();
    press("I'm finished for now");
    expect(screen.getByRole("region", { name: "Enjoy the break" })).toHaveTextContent("Your progress stays here for when you want it.");
    expect(screen.queryByText(/Answer one question today/)).toBeNull();
    show();
    expect(screen.getByRole("region", { name: "Today's practice" })).toBeInTheDocument();
  });

  it("asks for no reviews until the student goes on", () => {
    addMistakes(ids, "2027-03-01");
    show();
    expect(screen.queryByLabelText(/ due$/)).toBeNull();
    show("/mistakes");
    expect(screen.getByText("12 in your queue · they can wait today")).toBeInTheDocument();
    show();
    press("Keep practicing");
    expect(screen.getByRole("link", { name: /^Mistakes ?10 questions/ })).toBeInTheDocument();
    expect(screen.getByLabelText("10 due")).toBeInTheDocument();
  });

  it("asks for them again with a new date", () => {
    addMistakes(ids, "2027-03-01");
    show();
    press("Set a new date");
    press(/^Sat, May 1/);
    expect(screen.getByLabelText("10 due")).toBeInTheDocument();
  });

  it("lets a student go on", () => {
    show();
    press("Keep practicing");
    expect(screen.getByRole("region", { name: "Today's practice" })).toBeInTheDocument();
    show();
    expect(screen.queryByRole("region", { name: "Well done" })).toBeNull();
  });
});

it("reviews stay few around the SAT, also when many are due", () => {
  const many = POOL_TOPICS[0].questions.slice(0, 30).map(({ id }) => id);
  addMistakes(many, "2027-03-01");
  const reviews = () => [4, 5, 6, 7].map((day) => todaysReviews(loadMistakes(), `2027-03-0${day}`).ids.length);
  expect(reviews()).toEqual([10, 5, 0, 0]);
  saveSatDays(SAT, { over: true });
  expect(reviews()).toEqual([10, 5, 0, 15]);
});

it("reviews are ten again on other days", () => {
  addMistakes(ids, "2027-03-01");
  saveSatDays(SAT, { over: true });
  expect([4, 5, 6, 7].map((day) => todaysReviews(loadMistakes(), `2027-03-0${day}`).ids.length)).toEqual([10, 5, 0, 10]);
});
