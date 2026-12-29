import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { addDays, toIsoDay } from "../src/progress/dates";
import { answerMistake, dayShare, loadMistakes, todaysReviews } from "../src/progress/mistakes";
import { MISTAKES_STORAGE_KEY } from "../src/storage/storage-schema";

const today = toIsoDay(new Date());
const [first, second, third] = getQuestionBank("rw").questions;
const [math] = getQuestionBank("math").questions;

/** Question id → how many times it was right, and in how many days it is due */
function show(queue: Record<string, [right: number, days: number]>) {
  const entries = Object.entries(queue).map(([id, [right, days]]) => [id, { box: right + 1, dueOn: addDays(today, days), addedOn: addDays(today, -9) }]);
  localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  render(
    <MemoryRouter initialEntries={["/mistakes"]}>
      <App />
    </MemoryRouter>,
  );
}
const part = (name: string) => screen.getByRole("region", { name });
const rows = (name: string) => within(part(name)).getAllByRole("link", { name: /^(Review|Practice) this question/ }).map((link) => link.getAttribute("href")!.split("id=")[1]);

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("the Mistakes page with nothing on it", () => {
  it("says where mistakes come from, and its button goes somewhere", () => {
    show({});
    expect(screen.getByText("Nothing to review yet")).toBeInTheDocument();
    expect(screen.getByText("Questions you miss in tests, topic practice or the daily question come back here.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choose a skill" })).toHaveAttribute("href", "/practice");
    expect(screen.queryByText("Start review")).toBeNull();
    expect(screen.getByText(/^A miss comes back the next day, 3 days later, then 7 days after that\./)).toBeInTheDocument();
  });
});

describe("the list on the Mistakes page", () => {
  it("puts today's questions first and the others under them, soonest first", () => {
    show({ [first.id]: [2, 7], [second.id]: [0, 0], [third.id]: [1, 1], [math.id]: [0, -2] });
    expect(rows("Today")).toEqual([math.id, second.id]);
    expect(rows("Coming back")).toEqual([third.id, first.id]);
  });

  it("says how many times each one was right, and its topic and level", () => {
    show({ [second.id]: [0, 0], [third.id]: [1, 1], [first.id]: [2, 7] });
    expect(within(part("Today")).getByRole("img", { name: "Right 0 of 3 times" })).toHaveTextContent("0/3");
    const [once, twice] = within(part("Coming back")).getAllByRole("listitem");
    expect(within(once).getByRole("img", { name: "Right 1 of 3 times" })).toHaveTextContent("1/3");
    expect(within(twice).getByRole("img", { name: "Right 2 of 3 times" })).toBeInTheDocument();
    expect(once).toHaveTextContent(third.domain);
    expect(once).toHaveTextContent(new RegExp(third.difficulty, "i"));
    expect(once).toHaveTextContent(new Date(Date.now() + 86_400_000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }));
  });

  it("shows only the part that has questions", () => {
    show({ [first.id]: [1, 3] });
    expect(screen.queryByRole("region", { name: "Today" })).not.toBeInTheDocument();
    expect(rows("Coming back")).toEqual([first.id]);
  });

  const many = getQuestionBank("rw").questions.concat(getQuestionBank("math").questions, getQuestionBank("math", 2).questions).map(({ id }) => id);

  it("starts with the ones Today asks for, and shows the others when asked", () => {
    show(Object.fromEntries(many.slice(0, 40).map((id, i) => [id, [0, -(i % 5)]])));
    const share = todaysReviews(loadMistakes(), today).ids;
    expect(share).toHaveLength(15);
    expect(rows("Today")).toEqual(share);
    expect(part("Today")).toHaveTextContent(/^TodaySee all 40/);
    fireEvent.click(within(part("Today")).getByRole("button", { name: "See all 40" }));
    expect(rows("Today").slice(0, 15)).toEqual(share);
    expect(new Set(rows("Today"))).toEqual(new Set(many.slice(0, 40)));
    fireEvent.click(within(part("Today")).getByRole("button", { name: "Show fewer" }));
    expect(rows("Today")).toEqual(share);
  });

  it("shortens the ones that come back later too, and leaves a short list whole", () => {
    show(Object.fromEntries(many.slice(0, 26).map((id, i) => [id, [1, i < 10 ? 0 : i]])));
    expect(rows("Today")).toHaveLength(10);
    expect(within(part("Today")).queryByRole("button", { name: /^See all/ })).toBeNull();
    expect(rows("Coming back")).toEqual(many.slice(10, 20));
    fireEvent.click(within(part("Coming back")).getByRole("button", { name: "See all 16" }));
    expect(rows("Coming back")).toHaveLength(16);
  });

  it("still shows some once today's are done", () => {
    show(Object.fromEntries(many.slice(0, 40).map((id) => [id, [0, 0]])));
    cleanup();
    many.slice(0, 15).forEach((id) => answerMistake(id, false, today));
    render(<MemoryRouter initialEntries={["/mistakes"]}><App /></MemoryRouter>);
    expect(rows("Today")).toHaveLength(10);
    expect(part("Today")).toHaveTextContent(/^TodaySee all 25/);
  });

  it("says what really happens with a big pile", () => {
    show(Object.fromEntries(many.slice(0, 65).map((id) => [id, [0, 0]])));
    expect(screen.queryByText(/comes back the next day/)).toBeNull();
    expect(screen.getByText("Get a question right three times and it's learned. You work on about 40 at a time. When you learn one, a new one joins.")).toBeInTheDocument();
    const { reviews } = dayShare(loadMistakes(), today);
    expect(screen.getByText(`25 set aside · ${reviews} is enough today`)).toBeInTheDocument();
  });

  it("says when the day's reviews are done, and not how many are enough", () => {
    show(Object.fromEntries(many.slice(0, 65).map((id) => [id, [0, 0]])));
    const { reviews } = dayShare(loadMistakes(), today);
    const finish = () => {
      cleanup();
      todaysReviews(loadMistakes(), today).ids.forEach((id) => answerMistake(id, false, today));
      render(<MemoryRouter initialEntries={["/mistakes"]}><App /></MemoryRouter>);
    };
    expect(screen.getByText(new RegExp(`${reviews} is enough today`))).toBeInTheDocument();
    finish();
    expect(screen.queryByText(/enough today$/)).toBeNull();
    expect(screen.getByText(/ · you've done enough for today$/)).toBeInTheDocument();
    cleanup();
    localStorage.clear();
    // Also with a short list, where fewer are left than a day asks for
    show(Object.fromEntries(many.slice(0, 14).map((id) => [id, [0, 0]])));
    expect(screen.getByText("14 in your queue · 10 a day is enough")).toBeInTheDocument();
    finish();
    expect(screen.getByText("14 in your queue · you've done enough for today")).toBeInTheDocument();
  });

  it("counts what is left when one is removed, and again after Undo", () => {
    show({ [first.id]: [0, 0], [second.id]: [0, 0] });
    expect(part("Today")).toHaveTextContent(/^Today2/);
    fireEvent.click(screen.getAllByRole("button", { name: /^Remove from mistakes/ })[0]);
    expect(part("Today")).toHaveTextContent(/^Today1/);
    fireEvent.click(screen.getByRole("button", { name: /^Undo/ }));
    expect(part("Today")).toHaveTextContent(/^Today2/);
  });
});
