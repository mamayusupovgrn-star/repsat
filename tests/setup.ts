import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { loadMath } from "../src/components/exam/katex";
import { sets, topics } from "../src/data/question-index";
import { loadQuestions } from "../src/data/question-store";

// jsdom has no layout: its scrollTo only logs "Not implemented" as a console error
window.scrollTo = () => {};

// Every question's text is here, and the code that draws math, so a page can be drawn without waiting. tests/page-questions.test.tsx starts without it
await loadQuestions([...topics, ...Object.values(sets)].flatMap((group) => group.questions.map((question) => question.id)));
await loadMath();

afterEach(() => {
  window.localStorage.clear();
});

// jsdom knows <dialog> but not how to open one
HTMLDialogElement.prototype.show = HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
