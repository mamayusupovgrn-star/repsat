import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

// jsdom has no layout: its scrollTo only logs "Not implemented" as a console error
window.scrollTo = () => {};

afterEach(() => {
  window.localStorage.clear();
});
