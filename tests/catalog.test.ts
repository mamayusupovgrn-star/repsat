import { describe, expect, it } from "vitest";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../src/data/catalog";
import { POOL_TOPICS } from "../src/data/pool";
import indexHtml from "../index.html?raw";
import { DEFAULT_DESCRIPTION } from "../src/components/app/usePageMeta";
import { getAllSectionQuestions, getQuestionBank } from "../src/data/questions";

// The homepage reads these numbers instead of loading the banks, so they must match them
describe("homepage catalog", () => {
  it("lists every pool topic, in order", () => {
    expect(CATALOG_TOPICS).toEqual(POOL_TOPICS.map(({ slug, skill, section, questions }) => ({ slug, skill, section, count: questions.length })));
  });

  it("counts the same questions as the banks", () => {
    const pool = POOL_TOPICS.reduce((sum, topic) => sum + topic.questions.length, 0);
    expect(POOL_QUESTION_COUNT).toBe(pool);
    expect(TOTAL_QUESTION_COUNT).toBe(
      pool +
        getAllSectionQuestions("rw").length +
        getAllSectionQuestions("math").length +
        getQuestionBank("intro").questions.length,
    );
  });

  it("gives index.html the same description the pages use", () => {
    // Search engines and link previews read index.html before any script runs
    const html = indexHtml.replace(/\s+/g, " ");
    expect(html).toContain(`content="${DEFAULT_DESCRIPTION}"`);
  });
});
