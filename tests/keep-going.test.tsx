import { describe, expect, it } from "vitest";
import { findPoolTopic } from "../src/data/pool";
import { startedTopics } from "../src/progress/started-topics";
import type { SavedTopicAnswers } from "../src/progress/topic-answers";

const questionsOf = (slug: string) => findPoolTopic(slug)!.questions;
/** The first `count` questions of a topic, answered at this time */
const answered = (slug: string, count: number, at: number): SavedTopicAnswers =>
  Object.fromEntries(questionsOf(slug).slice(0, count).map(({ id }) => [id, { answer: "A", checked: true, seconds: 5, at }]));

// The homepage goes on with the first of these
describe("the topics to go on with", () => {
  it("are none before a topic is started", () => {
    expect(startedTopics({})).toEqual([]);
  });

  it("say how far they are, and which question is next", () => {
    const [topic] = startedTopics(answered("boundaries", 30, 1));
    expect(topic).toMatchObject({ slug: "boundaries", skill: "Boundaries", next: 30, done: 30, total: questionsOf("boundaries").length });
  });

  it("come the newest first, without the finished ones", () => {
    const all = {
      ...answered("boundaries", 3, 40),
      ...answered("transitions", 5, 10),
      ...answered("inferences", 2, 30),
      ...answered("words-in-context", questionsOf("words-in-context").length, 50),
    };
    expect(startedTopics(all).map(({ slug }) => slug)).toEqual(["boundaries", "inferences", "transitions"]);
  });

  it("point to the question that was skipped when the end was reached", () => {
    const saved = answered("boundaries", questionsOf("boundaries").length, 5);
    delete saved[questionsOf("boundaries")[6].id];
    expect(startedTopics(saved)[0].next).toBe(6);
  });
});
