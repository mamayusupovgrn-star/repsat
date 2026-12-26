import { StrictMode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "../src/routes";
import { loadActiveRun, saveActiveRun } from "../src/storage/storage-service";

// The router puts a reloaded page back where it was, after the page has drawn itself. On a test that is
// right only while the same test goes on. These run the site's own routes, and count where the window
// ends up: jsdom has no layout, so its position is kept here.
let y = 0;
let router: ReturnType<typeof createBrowserRouter>;
let scrollTo: MockInstance;

/** Opens the address in the window. In act, so that the router's own drawing, done in a transition, is finished */
async function open() {
  router = createBrowserRouter(routes);
  await act(async () => {
    render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>,
    );
  });
}

async function load(screenName: string) {
  await open();
  await screen.findByRole("main", { name: screenName });
}

/** Opens a module that isn't going on, and starts it */
async function start(screenName: string) {
  await open();
  fireEvent.click(await screen.findByRole("button", { name: "Start" }));
  const replace = screen.queryByRole("button", { name: "Discard and start new" });
  if (replace) fireEvent.click(replace);
  await screen.findByRole("main", { name: screenName });
}

/** Opens "Ready to start?" */
async function reloadToReady() {
  close();
  await open();
  await screen.findByRole("heading", { name: "Ready to start?" });
}

function close() {
  window.dispatchEvent(new Event("pagehide"));
  cleanup();
  router.dispose();
  y = 0; // a page that is loading starts at its top
}

async function reload(screenName: string, whileClosed = () => {}) {
  close();
  whileClosed();
  await load(screenName);
}

function submit() {
  fireEvent.click(screen.getByRole("button", { name: /^Question \d+ of \d+$/ }));
  fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));
  fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
  expect(screen.getByRole("main", { name: "Results" })).toBeInTheDocument();
}

describe("where a reloaded test page opens", () => {
  // The app, with every question, is loaded on demand: once here, so that no test's time goes on it
  beforeAll(() => import("../src/App"), 30_000);

  beforeEach(() => {
    y = 0;
    vi.spyOn(window, "scrollY", "get").mockImplementation(() => y);
    scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(((a: number | ScrollToOptions, b?: number) => {
      y = typeof a === "number" ? (b ?? 0) : (a.top ?? y);
    }) as typeof window.scrollTo);
  });

  afterEach(() => {
    cleanup();
    router.dispose();
    vi.restoreAllMocks();
    window.sessionStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("keeps the place in a test that is still going", async () => {
    window.history.replaceState(null, "", "/run/rw?mode=timed");
    await start("Question 1 of 27");
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    y = 120;

    await reload("Question 2 of 27");

    expect(y).toBe(120);
  });

  it("opens at the top when the results are reloaded, which asks to start a new test", async () => {
    window.history.replaceState(null, "", "/run/rw?mode=untimed");
    await start("Question 1 of 27");
    submit();
    y = 500;

    await reloadToReady();

    expect(scrollTo).toHaveBeenCalled();
    expect(y).toBe(0);
  });

  it("opens the results at the top when time ran out while the page was closed", async () => {
    window.history.replaceState(null, "", "/run/rw?mode=timed");
    await start("Question 1 of 27");
    y = 120;

    await reload("Results", () => {
      const { run } = loadActiveRun();
      saveActiveRun({ ...run!, deadlineEpochMs: Date.now() - 1000 });
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Time expired");
    expect(y).toBe(0);
  });

  it("opens another test at the top, whichever test is still saved", async () => {
    // Addresses typed into the same tab: the router cannot tell their history entries apart
    window.history.replaceState(null, "", "/run/rw?mode=untimed");
    await start("Question 1 of 27");
    y = 120;
    close();
    window.history.replaceState(null, "", "/run/rw?mode=untimed&module=2");
    await start("Question 1 of 27");
    expect(y).toBe(0);

    y = 120;
    close();
    window.history.replaceState(null, "", "/run/math?mode=untimed&build=easy-short-1");
    await start("Question 1 of 10");
    expect(y).toBe(0);

    // A built set is resumed by its build, so it keeps its place like any other
    y = 120;
    await reload("Question 1 of 10");
    expect(y).toBe(120);

    y = 120;
    close();
    window.history.replaceState(null, "", "/run/math?mode=untimed");
    await start("Question 1 of 22");
    expect(y).toBe(0);
  });

  it("opens at the top when the results are reloaded while another tab has a test going", async () => {
    window.history.replaceState(null, "", "/run/rw?mode=untimed");
    await start("Question 1 of 27");
    const { run } = loadActiveRun();
    submit();
    y = 500;
    saveActiveRun({ ...run!, runId: "other-tab", runType: "math" });

    await reloadToReady();

    expect(y).toBe(0);
  });

  it("keeps the place on Back to a test, and opens the same test at the top from a link", async () => {
    window.history.replaceState(null, "", "/run/rw?mode=untimed");
    await start("Question 1 of 27");
    y = 120;
    await act(() => router.navigate("/about"));
    await screen.findByRole("heading", { level: 1, name: /About/ });
    expect(y).toBe(0);
    y = 300;

    await act(() => router.navigate(-1));
    await screen.findByRole("main", { name: "Question 1 of 27" });
    expect(y).toBe(120);

    await act(() => router.navigate("/about"));
    expect(y).toBe(0); // another visit, not Back to the one left at 300
    await act(() => router.navigate("/run/rw?mode=untimed"));
    await screen.findByRole("main", { name: "Question 1 of 27" });
    expect(y).toBe(0);
  });

  it("still tells the student when a damaged save was reset", async () => {
    // Deciding on the place reads the save too, and must leave a damaged one for the page to report
    window.history.replaceState(null, "", "/about");
    await open();
    await screen.findByRole("heading", { level: 1 });
    window.localStorage.setItem("repsat:v1:active-run", "{damaged");

    await act(() => router.navigate("/run/rw?mode=untimed"));

    expect(await screen.findByText(/We reset a corrupted browser save/)).toBeInTheDocument();
  });

  it("keeps the place on every other page", async () => {
    window.history.replaceState(null, "", "/about");
    await open();
    await screen.findByRole("heading", { level: 1 });
    y = 300;

    close();
    await open();
    await screen.findByRole("heading", { level: 1 });

    expect(y).toBe(300);
  });
});
