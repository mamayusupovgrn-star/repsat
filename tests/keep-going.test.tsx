import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic } from "../src/data/pool";
import { TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";

const questionsOf = (slug: string) => findPoolTopic(slug)!.questions;
const saved: Record<string, object> = {};
/** The first `count` questions of a topic, answered at this time */
function answered(slug: string, count: number, at: number) {
  for (const { id } of questionsOf(slug).slice(0, count)) saved[id] = { answer: "A", checked: true, seconds: 5, at };
}
function show() {
  localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
  render(
    <MemoryRouter initialEntries={["/app"]}>
      <App />
    </MemoryRouter>,
  );
}
const tanks = () => within(screen.getByRole("region", { name: "Keep going" })).getAllByRole("link");

beforeEach(() => {
  for (const id of Object.keys(saved)) delete saved[id];
  localStorage.clear();
});
afterEach(cleanup);

describe("Keep going on the Today page", () => {
  it("is not there before a topic is started", () => {
    show();
    expect(screen.queryByRole("region", { name: "Keep going" })).not.toBeInTheDocument();
  });

  it("opens a started topic, and says which question is next", () => {
    answered("boundaries", 30, 1);
    show();
    const [tank] = tanks();
    const total = questionsOf("boundaries").length;
    expect(tank).toHaveAccessibleName(`Boundaries, ${30} of ${total} done, Question 31`);
    expect(tank).toHaveAttribute("href", "/practice/topic/boundaries");
  });

  it("shows the last three topics, the newest first", () => {
    answered("boundaries", 3, 40);
    answered("transitions", 5, 10);
    answered("inferences", 2, 30);
    answered("rhetorical-synthesis", 1, 20);
    show();
    expect(tanks().map((tank) => tank.getAttribute("href"))).toEqual([
      "/practice/topic/boundaries",
      "/practice/topic/inferences",
      "/practice/topic/rhetorical-synthesis",
    ]);
  });

  it("leaves out a topic that is finished or was started over", () => {
    answered("boundaries", questionsOf("boundaries").length, 5);
    for (const { id } of questionsOf("transitions").slice(0, 4)) saved[id] = { at: 9 };
    answered("inferences", 1, 1);
    show();
    expect(tanks().map((tank) => tank.getAttribute("href"))).toEqual(["/practice/topic/inferences"]);
  });

  it("points to the question that was skipped when the end was reached", () => {
    answered("boundaries", questionsOf("boundaries").length, 5);
    delete saved[questionsOf("boundaries")[6].id];
    show();
    expect(tanks()[0]).toHaveTextContent("Question 7");
  });
});
