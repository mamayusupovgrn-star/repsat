import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import App from "../src/App";
import { loadActiveRun, loadRunHistory } from "../src/storage/storage-service";

type Place = string | { pathname: string; search: string; state: unknown };

function open(place: Place) {
  const router = createMemoryRouter([{ path: "*", element: <App /> }], { initialEntries: [place] });
  render(<RouterProvider router={router} />);
  return router;
}
/** What a refresh does: the page starts over, and the browser keeps the address and its state */
function refresh(router: ReturnType<typeof open>) {
  const { pathname, search, state } = router.state.location;
  cleanup();
  return open({ pathname, search, state });
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
async function finish() {
  fireEvent.click(screen.getByRole("button", { name: /^Question \d+ of/ }));
  press(/Go to Check Your Work|Check Your Work/);
  press("Submit Module");
  await act(async () => {
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
  });
}
const pick = (group: string, option: string) =>
  fireEvent.click(within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { name: option }));
const chosen = (group: string) =>
  within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { checked: true }).getAttribute("aria-label") ??
  within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { checked: true }).textContent;
const ticket = () => screen.getByRole("region", { name: "Your test" });

afterEach(cleanup);

describe("results after a refresh", () => {
  it("come back, instead of the start page of the same test", async () => {
    const router = open("/run/math?mode=untimed&build=hard-short-1");
    press("Start");
    await finish();
    expect(screen.getByText("Practice test complete")).toBeInTheDocument();
    const again = refresh(router);
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: /^Completed / })).toBeInTheDocument());
    expect(again.state.location.pathname).toBe(`/review/${loadRunHistory().runs[0].runId}`);
  });

  it("come back after a refresh in the middle of the answers too", async () => {
    const router = open("/run/math?mode=untimed&build=hard-short-1");
    press("Start");
    await finish();
    await act(async () => press("Review all"));
    refresh(router);
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: /^Completed / })).toBeInTheDocument());
  });

  it("stay away once the student takes the test again", async () => {
    const router = open("/run/math?mode=untimed&build=hard-short-1");
    press("Start");
    await finish();
    await act(async () => press("Take this test again"));
    const ready = refresh(router);
    expect(screen.getByRole("heading", { name: "Ready to start?" })).toBeInTheDocument();
    press("Start");
    press("Next");
    refresh(ready);
    expect(screen.getByRole("button", { name: "Question 2 of 10" })).toBeInTheDocument();
  });
});

it("says which tests give an SAT score, and links to them", async () => {
  open("/run/math?mode=untimed&build=hard-module-1");
  press("Start");
  await finish();
  expect(screen.getByText(/This test has only hard questions/)).toHaveTextContent(
    "This test has only hard questions. The real SAT mixes levels, so take a mixed-level set to see an estimated SAT score.",
  );
  expect(screen.getByRole("link", { name: "mixed-level set" })).toHaveAttribute("href", "/practice#modules");
});

describe("the test builder", () => {
  it("remembers the last choices", () => {
    open("/practice#build");
    pick("Section", "Math");
    pick("Difficulty", "Hard");
    pick("Length", "Module");
    pick("Timing", "Untimed");
    cleanup();
    open("/practice#build");
    expect(ticket()).toHaveTextContent(/Math\s· Hard\s· Module 1/);
    expect(chosen("Timing")).toBe("Untimed");
  });

  it.each(["{broken", "null", "[]", '{"section":"art","length":"short","level":"hard","timing":"timed"}'])(
    "starts on the usual choices when what was kept can't be used: %s",
    (kept) => {
      localStorage.setItem("repsat:v1:builder", kept);
      open("/practice#build");
      expect(ticket()).toHaveTextContent(/Reading & Writing\s· Medium\s· Short 1/);
    },
  );

  it("goes on with an unfinished test when the same one is started, without asking", async () => {
    open("/run/rw?mode=timed&build=medium-short-1");
    press("Start");
    press("Next");
    cleanup();
    const router = open("/practice#build");
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Start test" }));
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(router.state.location.pathname).toBe("/run/rw");
    expect(screen.getByRole("button", { name: "Question 2 of 10" })).toBeInTheDocument();
  });

  it("still asks before another test, or the same one with other timing, takes its place", async () => {
    open("/run/rw?mode=timed&build=medium-short-1");
    press("Start");
    cleanup();
    open("/practice#build");
    pick("Timing", "Untimed");
    fireEvent.click(screen.getByRole("link", { name: "Start test" }));
    expect(screen.getByRole("dialog", { name: "Replace unfinished test?" })).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ timingMode: "timed" });
  });
});

it("says that an untimed test is saved when the student leaves it, and where Exit goes", async () => {
  open("/run/rw?mode=untimed&build=easy-short-1");
  press("Start");
  press("Exit Test");
  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveTextContent("Your answers are saved. You can go on where you stopped.");
  await act(async () => {
    fireEvent.click(within(dialog).getByRole("button", { name: "Exit to Today" }));
  });
  expect(screen.getByRole("heading", { level: 1, name: /Good (morning|afternoon|evening)/ })).toBeInTheDocument();
  expect(screen.getByText("You have an unfinished practice test.")).toBeInTheDocument();
});
