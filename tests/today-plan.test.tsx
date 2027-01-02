import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic, skillOf } from "../src/data/pool";
import { getBankInfo } from "../src/data/questions";
import type { Question } from "../src/data/schemas/question-schema";
import { pickDailyQuestion, saveDailyAttempt } from "../src/progress/daily";
import { recordActivity } from "../src/progress/activity";
import { addMistakes, answerMistake } from "../src/progress/mistakes";
import { countAnswer } from "../src/pages/TopicPracticePage";
import { todaysQuestions } from "../src/progress/day-plan";
import { forgetTopicAnswers, loadTopicAnswers, markTopicAnswersChecked, saveTopicAnswers } from "../src/progress/topic-answers";
import { DAILY_STORAGE_KEY, MISTAKES_STORAGE_KEY, TOPIC_ANSWERS_STORAGE_KEY, WORDS_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveCompletedRun, saveTestDate } from "../src/storage/storage-service";
import { FULL_TOPICS } from "./full-topics";
import { knowEveryWord } from "./know-every-word";
import { validRun } from "./sync-helpers";

const TODAY = "2027-01-14";
const NOW = new Date(2027, 0, 14, 12).getTime();
const YESTERDAY = NOW - 86_400_000;
const of = (slug: string) => FULL_TOPICS.find((topic) => topic.slug === slug)!.questions;
const right = (q: Question) => (q.type === "mcq" ? q.correctAnswer : String(q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]));
const wrong = (q: Question) => (q.type === "mcq" ? "ABCD".replace(q.correctAnswer, "")[0] : "98761");

/** A Math set, everything right but the questions of these skills */
const mathSet = (number: 1 | 2 | 3, missed: string[]) => ({
  ...validRun(`set-${number}`, YESTERDAY),
  runType: "math" as const,
  moduleNumber: number,
  submittedAnswers: Object.fromEntries((getBankInfo("math", number).questions as Question[]).map((q) => [q.id, missed.includes(skillOf(q.id)!) ? null : right(q)])),
});

/** Skill practice: the places from..to of a skill, the first `correct` of them right */
function practiced(slug: string, from: number, to: number, correct: number, at = YESTERDAY) {
  const saved = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY) ?? "{}");
  of(slug).slice(from, to).forEach((q, i) => (saved[q.id] = { answer: i < correct ? right(q) : wrong(q), checked: true, seconds: 20, at: at + i }));
  localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
}
/** Reading and Writing is known too, and strong, so the plan asks for no set of it */
const knowsReading = () => practiced("words-in-context", 0, 10, 10, NOW - 5 * 86_400_000);
const show = (path: string) => {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
};
const box = () => screen.getByRole("region", { name: /^(Today's practice|Done for today)$/ });
const steps = () => within(box()).getAllByRole("listitem").map((item) => item.textContent!.replace(/^\d/, ""));
const plan = () => {
  show("/app");
  return steps();
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const answer = (q: Question) =>
  q.type === "mcq"
    ? fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(q.correctAnswer)])
    : fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: right(q) } });
const daily = () => saveDailyAttempt(TODAY, { questionId: pickDailyQuestion(TODAY).id, answer: "A", correct: true });

beforeEach(() => {
  localStorage.clear();
  // Without this, the misses of a saved test would fill the mistakes
  localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
  knowEveryWord();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("today's practice", () => {
  beforeEach(knowsReading);

  it("is the daily question, the mistakes and the weakest skill", () => {
    practiced("boundaries", 0, 10, 7);
    practiced("linear-functions", 0, 10, 4, YESTERDAY - 60_000);
    addMistakes(of("transitions").slice(0, 12).map(({ id }) => id), "2027-01-10");
    show("/app");
    expect(steps()).toEqual(["Daily question1 question", "Mistakes10 questions", "Linear functions10 questions"]);
    expect(box()).toHaveTextContent("0 of 21 done");
    expect(within(box()).getByRole("link", { name: "Start Daily question" })).toHaveAttribute("href", "/daily");
  });

  it("goes on with what is not done yet, and counts every question", () => {
    practiced("linear-functions", 0, 10, 4);
    const missed = of("transitions").slice(0, 12).map(({ id }) => id);
    addMistakes(missed, "2027-01-10");
    daily();
    missed.slice(0, 4).forEach((id) => answerMistake(id, true, TODAY));
    show("/app");
    expect(steps().slice(0, 2)).toEqual(["Daily question (done)Right", "Mistakes4 of 10"]);
    expect(box()).toHaveTextContent("5 of 21 done");
    expect(within(box()).getByRole("link", { name: "Continue Mistakes" })).toHaveAttribute("href", "/mistakes/review?today=1");
  });

  it("swaps five skill questions for five mistakes while many are due, and stays as long", () => {
    practiced("linear-functions", 0, 10, 4);
    const missed = of("transitions").slice(0, 21).map(({ id }) => id);
    addMistakes(missed, "2027-01-10");
    show("/app");
    expect(steps()).toEqual(["Daily question1 question", "Mistakes15 questions", "Linear functions5 questions"]);
    expect(box()).toHaveTextContent("0 of 21 done");
    daily();
    // The day keeps its numbers, though fewer than twenty are left now
    missed.slice(0, 15).forEach((id, i) => answerMistake(id, i % 2 === 0, TODAY));
    show("/app");
    expect(steps().slice(1)).toEqual(["Mistakes (done)15 reviewed", "Linear functions5 questions"]);
    fireEvent.click(within(box()).getByRole("link", { name: "Continue Linear functions" }));
    for (const q of of("linear-functions").slice(10, 15)) {
      expect(screen.getByRole("button", { name: /of 5$/ })).toBeInTheDocument();
      answer(q);
      press("Check");
      fireEvent.click(screen.getByRole("button", { name: /^(Next|See results)$/ }));
    }
    press("Back to Today");
    expect(screen.getByRole("heading", { name: "Done for today" })).toBeInTheDocument();
    expect(box()).toHaveTextContent("21 of 21 done");
  });

  it("is mistakes instead of new skill questions while a big pile of them waits, and stays as long", () => {
    practiced("linear-functions", 0, 10, 4);
    const missed = of("transitions").slice(0, 61).map(({ id }) => id);
    addMistakes(missed, "2027-01-10");
    show("/app");
    expect(steps()).toEqual(["Daily question1 question", "Mistakes20 questions"]);
    expect(box()).toHaveTextContent("0 of 21 done");
    expect(screen.getByText(/Time for more/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Tomorrow" })).toBeNull();
    daily();
    // The day keeps its numbers, though fewer than sixty are left now
    missed.slice(0, 20).forEach((id) => answerMistake(id, true, TODAY));
    show("/app");
    expect(screen.getByRole("heading", { name: "Done for today" })).toBeInTheDocument();
    // The water has risen over the last test, and says what comes back
    expect(screen.getByRole("region", { name: "Tomorrow" })).toHaveTextContent("15 mistakes come back.");
    expect(Number(document.querySelector<HTMLElement>(".a-foot .a-liquid")!.style.getPropertyValue("--fill"))).toBeGreaterThan(0.85);
    expect(screen.queryByRole("region", { name: "Last test" })).toBeNull();
    expect(box()).toHaveTextContent("21 of 21 done");
    // Below that, skills are back
    vi.setSystemTime(NOW + 86_400_000);
    show("/app");
    expect(steps().slice(1)).toEqual(["Mistakes15 questions", "Linear functions5 questions"]);
  });

  it("brings a skill back every third day, also when the pile never gets smaller", () => {
    practiced("linear-functions", 0, 10, 4);
    addMistakes(of("transitions").slice(0, 90).map(({ id }) => id), "2027-01-10");
    const days = [0, 1, 2, 3, 4, 5].map((day) => {
      vi.setSystemTime(NOW + day * 86_400_000);
      show("/app");
      return steps().slice(1).join(", ");
    });
    const [pause, skill] = ["Mistakes20 questions", "Mistakes15 questions, Linear functions5 questions"];
    expect(days).toEqual([pause, pause, skill, pause, pause, skill]);
  });

  it("asks for a set of a subject it knows nothing about also with a big pile", () => {
    localStorage.removeItem(TOPIC_ANSWERS_STORAGE_KEY);
    practiced("boundaries", 0, 10, 4);
    addMistakes(of("transitions").slice(0, 61).map(({ id }) => id), "2027-01-10");
    show("/app");
    expect(steps().slice(1)).toEqual(["Mistakes20 questions", "Math · Set 122 questions"]);
  });

  it("counts any skill, and only today's answers", () => {
    practiced("linear-functions", 0, 10, 4);
    practiced("boundaries", 0, 4, 4, NOW - 3_600_000);
    show("/app");
    // Goes on with the skill that was started today
    expect(steps()[1]).toBe("Boundaries4 of 10");
    practiced("boundaries", 4, 12, 8, NOW - 1_800_000);
    show("/app");
    expect(steps()[1]).toBe("Boundaries (done)12 done");
    expect(box()).toHaveTextContent("10 of 11 done");
  });

  it("takes the skill missed most in the weakest topic while a module says too little about a skill", () => {
    saveCompletedRun(mathSet(1, ["systems-of-two-linear-equations-in-two-variables", "linear-functions"]));
    show("/app");
    expect(steps()[1]).toBe("Systems of two linear equations in two variables10 questions");
    // One strong skill is known by now, which doesn't hide the weak topic
    expect(within(screen.getByRole("region", { name: "Your weakest topics" })).getByRole("link", { name: /^Algebra/ })).toHaveAttribute("href", "/practice#algebra");
  });

  it("is done after a module too, without any skill", () => {
    practiced("linear-functions", 0, 10, 4);
    daily();
    saveCompletedRun({ ...validRun("set", NOW - 3_600_000), totalQuestions: 27 });
    show("/app");
    expect(steps()[1]).toMatch(/\(done\)/);
    expect(box()).toHaveTextContent("28 of 28 done");
    expect(screen.getByRole("heading", { name: "Done for today" })).toBeInTheDocument();
    expect(within(box()).getByRole("link", { name: "Choose a skill" })).toHaveAttribute("href", "/practice");
    expect(screen.queryByText(/Time for more/)).toBeNull();
  });

  it("offers a module only as something more", () => {
    practiced("linear-functions", 0, 10, 4);
    show("/app");
    expect(screen.getByText(/Time for more/)).toHaveTextContent("Time for more? Reading & Writing · Set 1, 32 min");
    expect(within(box()).queryByText(/Set 1/)).toBeNull();
  });
});

describe("both subjects", () => {
  const set = "Math · Set 1";

  it("asks for a set of the one it knows nothing about", () => {
    practiced("boundaries", 0, 10, 4);
    show("/app");
    expect(steps()).toEqual(["Daily question1 question", `${set}22 questions`]);
    expect(screen.queryByText(/Time for more/)).toBeNull();
    // A few daily questions say too little
    const daily = Object.fromEntries(of("linear-functions").slice(0, 3).map((q, i) => [`2027-01-0${i + 1}`, { questionId: q.id, answer: right(q), correct: true }]));
    localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(daily));
    show("/app");
    expect(steps()[1]).toBe(`${set}22 questions`);
    // Whoever started a skill today goes on with it
    practiced("boundaries", 10, 13, 2, NOW - 3_600_000);
    show("/app");
    expect(steps()[1]).toBe("Boundaries3 of 10");
  });

  it("take turns, a day each", () => {
    practiced("boundaries", 0, 10, 1, YESTERDAY - 86_400_000);
    practiced("linear-functions", 0, 10, 7, YESTERDAY - 2 * 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Linear functions10 questions");
    // Halfway, it is still Math's day
    practiced("linear-functions", 10, 14, 4, NOW - 3_600_000);
    show("/app");
    expect(steps()[1]).toBe("Linear functions4 of 10");
    practiced("linear-functions", 14, 20, 6, NOW - 1_800_000);
    vi.setSystemTime(NOW + 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Boundaries10 questions");
  });

  /** No skill of Math is new: the others are known and strong */
  const knowsMath = (...but: string[]) =>
    FULL_TOPICS.filter(({ section, slug }) => section === "math" && !but.includes(slug)).forEach(({ slug }) => practiced(slug, 0, 10, 10, NOW - 20 * 86_400_000));

  it("bring the weakest three skills in turn, so none of them takes every day", () => {
    const weak = ["linear-functions", "circles", "percentages", "area-and-volume"];
    knowsMath(...weak);
    // Weakest first, and the weakest was practiced last
    weak.forEach((slug, i) => practiced(slug, 0, 10, i + 2, YESTERDAY - i * 86_400_000));
    practiced("words-in-context", 0, 10, 10, NOW - 9 * 86_400_000);
    const days = [0, 1, 2, 3].map((day) => {
      vi.setSystemTime(NOW + day * 86_400_000);
      show("/app");
      const name = steps()[1].replace("10 questions", "");
      const { slug } = FULL_TOPICS.find(({ skill }) => skill === name)!;
      practiced(slug, 10 + 10 * day, 20 + 10 * day, 2, NOW + day * 86_400_000);
      return slug;
    });
    expect(days).toEqual(["percentages", "circles", "linear-functions", "percentages"]);
  });

  it("are weak skills and ones not practiced yet in turn", () => {
    const at = (days: number) => NOW - days * 86_400_000;
    practiced("linear-functions", 0, 10, 2, at(9));
    practiced("circles", 0, 10, 3, at(7));
    practiced("percentages", 0, 10, 3, at(5));
    practiced("words-in-context", 0, 10, 10, YESTERDAY);
    show("/app");
    // The last one was new: a weak one has its turn
    expect(steps()[1]).toBe("Linear functions10 questions");
    practiced("linear-functions", 10, 20, 2, at(3));
    show("/app");
    // The last one was not: a new one
    const next = steps()[1].replace("10 questions", "");
    expect(["Linear functions", "Circles", "Percentages"]).not.toContain(next);
    expect(FULL_TOPICS.find(({ skill }) => skill === next)!.section).toBe("math");
  });

  it("change to the next lowest skill when only one is weak", () => {
    knowsMath("linear-functions", "circles", "percentages");
    practiced("linear-functions", 0, 10, 4);
    practiced("circles", 0, 10, 9, YESTERDAY - 86_400_000);
    practiced("percentages", 0, 10, 10, YESTERDAY - 2 * 86_400_000);
    practiced("words-in-context", 0, 10, 10, NOW - 9 * 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Circles10 questions");
    practiced("circles", 10, 20, 9, NOW);
    vi.setSystemTime(NOW + 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Linear functions10 questions");
  });

  it("leave the day to the weak one while the other is strong", () => {
    practiced("boundaries", 0, 10, 4);
    practiced("linear-functions", 0, 10, 10, YESTERDAY - 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Boundaries10 questions");
  });
});

describe("the second day", () => {
  const set = "Math · Set 1";
  const missed = of("boundaries").slice(0, 4).map(({ id }) => id);
  /** Yesterday was the first day: Reading and Writing is known, and left four mistakes */
  const firstDay = () => {
    practiced("words-in-context", 0, 10, 10);
    recordActivity("2027-01-13", 10);
    addMistakes(missed, "2027-01-13", TODAY);
  };

  it("leaves the first mistakes for the day after, next to a set", () => {
    firstDay();
    show("/app");
    expect(steps()).toEqual(["Daily question1 question", `${set}22 questions`]);
    expect(screen.queryByLabelText(/ due$/)).toBeNull();
    // Whoever wants to can still review them
    show("/mistakes");
    expect(screen.getByText("4 in your queue · they can wait today")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review R&W (4)" })).toBeInTheDocument();
  });

  it("doesn't get longer once the set is taken, and the day after brings them", () => {
    firstDay();
    saveCompletedRun({ ...mathSet(1, []), completedAtEpochMs: NOW - 3_600_000 });
    recordActivity(TODAY, 22);
    show("/app");
    expect(steps()).toHaveLength(2);
    expect(steps()[1]).toContain("(done)");
    vi.setSystemTime(NOW + 86_400_000);
    show("/app");
    expect(steps()[1]).toBe("Mistakes4 questions");
  });

  it("has them when both subjects are known already, and any later day does too", () => {
    firstDay();
    practiced("linear-functions", 0, 10, 4);
    show("/app");
    expect(steps()[1]).toBe("Mistakes4 questions");
    localStorage.removeItem(TOPIC_ANSWERS_STORAGE_KEY);
    show("/app");
    expect(steps()[1]).not.toBe("Mistakes4 questions");
    recordActivity("2027-01-10", 1);
    show("/app");
    expect(steps()[1]).toBe("Mistakes4 questions");
  });

  it("still has a few on the day before the SAT", () => {
    firstDay();
    saveTestDate("2027-01-15");
    show("/app");
    expect(screen.getByLabelText("4 due")).toBeInTheDocument();
  });

  it("isn't promised for them on the first one", () => {
    const [q] = of("boundaries");
    expect(countAnswer(q, null, false)).toBe("Added to your mistakes. It comes back in a day or two.");
    saveDailyAttempt(TODAY, { questionId: pickDailyQuestion(TODAY).id, answer: "A", correct: false });
    show("/app");
    expect(steps()[0]).toContain("Back soon");
    show("/mistakes");
    expect(screen.getByText(/^A miss comes back in a day or two, 3 days later/)).toBeInTheDocument();
    // From the second day on, tomorrow is true
    vi.setSystemTime(NOW + 86_400_000);
    expect(countAnswer(q, null, false)).toBe("Added to your mistakes. It comes back tomorrow.");
  });
});

describe("one button for all of today", () => {
  beforeEach(knowsReading);

  it("leads from part to part, and back to Today at the end", () => {
    practiced("linear-functions", 0, 10, 4);
    const missed = of("transitions")[0];
    addMistakes([missed.id], "2027-01-10");
    show("/app");
    fireEvent.click(screen.getByRole("link", { name: "Start Daily question" }));
    const [first] = FULL_TOPICS.flatMap(({ questions }) => questions).filter(({ id }) => id === pickDailyQuestion(TODAY).id);
    answer(first);
    press("Check");
    press("Next: Mistakes");
    answer(missed);
    press("Check");
    press("Next: Practice");
    // The ten after the ones done before
    for (const q of of("linear-functions").slice(10, 20)) {
      expect(screen.getByRole("button", { name: /of 10$/ })).toBeInTheDocument();
      answer(q);
      press("Check");
      fireEvent.click(screen.getByRole("button", { name: /^(Next|See results)$/ }));
    }
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("10 of 10 right");
    press("Back to Today");
    expect(screen.getByRole("heading", { name: "Done for today" })).toBeInTheDocument();
    expect(box()).toHaveTextContent("12 of 12 done");
  });

  it("leads to the words once the questions are done", () => {
    localStorage.removeItem(WORDS_STORAGE_KEY);
    daily();
    practiced("boundaries", 0, 9, 9, NOW - 3_600_000);
    const [last] = of("linear-functions");
    show("/practice/topic/linear-functions?today=1");
    answer(last);
    press("Check");
    press("Next: Word cards");
    expect(screen.getByRole("button", { name: "Show meaning" })).toBeInTheDocument();
  });

  it("shows the next part on the results of a longer review", () => {
    practiced("linear-functions", 0, 10, 4);
    const missed = of("transitions").slice(0, 2);
    addMistakes(missed.map(({ id }) => id), "2027-01-10");
    daily();
    show("/mistakes/review?today=1");
    answer(missed[0]);
    press("Next");
    answer(missed[1]);
    press("Finish review");
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    press("Next: Linear functions");
    expect(screen.getByRole("button", { name: "Question 1 of 10" })).toBeInTheDocument();
  });

  it("keeps the same ten questions when it is left in the middle", () => {
    practiced("linear-functions", 0, 10, 4);
    const own = of("linear-functions");
    show("/practice/topic/linear-functions?today=1");
    answer(own[10]);
    press("Next");
    press("Next"); // the second one is left out
    answer(own[12]);
    press("Check");
    show("/app");
    expect(steps()[1]).toBe("Linear functions2 of 10");
    show("/practice/topic/linear-functions?today=1");
    expect(screen.getByRole("button", { name: "Question 4 of 10" })).toBeInTheDocument();
    expect(Object.keys(loadTopicAnswers())).toHaveLength(22);
  });

  it("asks for no more than what is left of ten", () => {
    practiced("boundaries", 0, 7, 7, NOW - 3_600_000);
    show("/practice/topic/linear-functions?today=1");
    expect(screen.getByRole("button", { name: "Question 1 of 3" })).toBeInTheDocument();
  });

  it("keeps today's count when the skill starts over", () => {
    practiced("circles", 0, 10, 4, NOW - 60_000);
    const before = plan();
    forgetTopicAnswers(of("circles").map(({ id }) => id));
    expect(loadTopicAnswers()).not.toHaveProperty(of("circles")[0].id);
    expect(plan()).toEqual(before);
    expect(before.at(-1)!).toContain("10 done");
    // Not on another day
    vi.setSystemTime(NOW + 86_400_000);
    expect(plan().join()).not.toContain("10 done");
  });

  it("asks only for the rest of the ten after starting over, the same questions included", () => {
    practiced("circles", 0, 4, 1, NOW - 60_000);
    forgetTopicAnswers(of("circles").map(({ id }) => id));
    const left = () => todaysQuestions(findPoolTopic("circles")!, new Date()).map(({ id }) => id);
    const first = of("circles").slice(0, 6).map(({ id }) => id);
    expect(left()).toEqual(first);
    saveTopicAnswers({ [first[0]]: { answer: "A", checked: false, seconds: 5 } });
    markTopicAnswersChecked([first[0]]);
    expect(plan().at(-1)!).toContain("5 of 10");
    expect(left()).toEqual(first);
    saveTopicAnswers(Object.fromEntries(first.map((id) => [id, { answer: "A", checked: true, seconds: 5 }])));
    expect(plan().at(-1)!).toContain("10 done");
    // Once more on the same day
    forgetTopicAnswers(first);
    expect(plan().at(-1)!).toContain("10 done");
  });

  it("opens the whole skill once ten are done elsewhere", () => {
    practiced("boundaries", 0, 10, 7, NOW - 3_600_000);
    show("/practice/topic/linear-functions?today=1");
    expect(screen.getByRole("button", { name: `Question 1 of ${of("linear-functions").length}` })).toBeInTheDocument();
  });

  it("asks for nothing more on the day before the SAT", () => {
    saveTestDate("2027-01-15");
    practiced("linear-functions", 0, 10, 4);
    show("/daily");
    answer(FULL_TOPICS.flatMap(({ questions }) => questions).find(({ id }) => id === pickDailyQuestion(TODAY).id)!);
    press("Check");
    expect(screen.getByRole("button", { name: "Back to Today" })).toBeInTheDocument();
  });
});

describe("the weakest skills", () => {
  const card = () => screen.getByRole("region", { name: "Your weakest skills" });

  it("are three at most, the weakest first, without the strong ones", () => {
    practiced("boundaries", 0, 10, 7);
    practiced("linear-functions", 0, 10, 4);
    practiced("inferences", 0, 10, 6);
    practiced("transitions", 0, 10, 5);
    practiced("words-in-context", 0, 10, 8);
    show("/app");
    const links = within(card()).getAllByRole("link").filter((link) => link.textContent !== "All skills");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["linear-functions", "transitions", "inferences"].map((slug) => `/practice/topic/${slug}`));
    expect(links[0]).toHaveTextContent("Linear functions4 of 10 right40%");
    expect(within(card()).getByRole("link", { name: "All skills" })).toHaveAttribute("href", "/practice#skills");
  });

  it("are known from modules alone", () => {
    knowsReading();
    const systems = "systems-of-two-linear-equations-in-two-variables";
    for (const number of [1, 2, 3] as const) saveCompletedRun(mathSet(number, [systems]));
    show("/app");
    expect(within(card()).getAllByRole("listitem")).toHaveLength(1);
    expect(card()).toHaveTextContent("Systems of linear equations0 of 6 right0%");
    expect(steps()[1]).toBe("Systems of two linear equations in two variables10 questions");
    show("/practice");
    expect(screen.getByRole("link", { name: /^Practice Systems of two linear equations/ })).toHaveAccessibleName(/, 0% right$/);
  });

  it("say so when there are none, or too few answers", () => {
    show("/app");
    expect(card()).toHaveTextContent("Practice a skill or finish a module to see your weak spots");
    practiced("boundaries", 0, 4, 1);
    show("/app");
    expect(card()).toHaveTextContent("Answer at least 5 questions in a skill to see how it's going");
    practiced("boundaries", 0, 10, 10);
    show("/app");
    expect(card()).toHaveTextContent("No weak spots right now. Skills under 80% show up here.");
  });
});
