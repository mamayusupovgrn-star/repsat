import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { addDays, toIsoDay } from "../src/progress/dates";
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

  it("counts what is left when one is removed, and again after Undo", () => {
    show({ [first.id]: [0, 0], [second.id]: [0, 0] });
    expect(part("Today")).toHaveTextContent(/^Today2/);
    fireEvent.click(screen.getAllByRole("button", { name: /^Remove from mistakes/ })[0]);
    expect(part("Today")).toHaveTextContent(/^Today1/);
    fireEvent.click(screen.getByRole("button", { name: /^Undo/ }));
    expect(part("Today")).toHaveTextContent(/^Today2/);
  });
});
