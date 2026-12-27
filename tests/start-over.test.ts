import { afterEach, expect, it, vi } from "vitest";
import { MISTAKES_STORAGE_KEY, TEST_DATE_STORAGE_KEY, THEME_STORAGE_KEY } from "../src/storage/storage-schema";
import { startOver } from "../src/sync/start-over";

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

it("reloads the tab, and undoes what its page still saves about the last student", () => {
  localStorage.setItem(THEME_STORAGE_KEY, "dark");
  localStorage.setItem(TEST_DATE_STORAGE_KEY, "2027-03-13"); // the next student's
  sessionStorage.setItem("repsat:v1:graph", "theirs");
  // What a question page does as it closes
  const save = () => {
    localStorage.setItem(MISTAKES_STORAGE_KEY, "theirs");
    localStorage.setItem(TEST_DATE_STORAGE_KEY, "2020-01-01");
    sessionStorage.setItem("repsat:v1:graph", "theirs");
  };
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", save);
  const reload = vi.fn();

  startOver(reload);
  expect(reload).toHaveBeenCalledTimes(1);
  // Browsers send both on the way out, in this order
  window.dispatchEvent(new Event("pagehide"));
  document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));

  expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBeNull();
  expect(localStorage.getItem(TEST_DATE_STORAGE_KEY)).toBe("2027-03-13");
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  expect(sessionStorage.getItem("repsat:v1:graph")).toBeNull();
  window.removeEventListener("pagehide", save);
  document.removeEventListener("visibilitychange", save);
});
