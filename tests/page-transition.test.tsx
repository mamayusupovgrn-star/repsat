import { act, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Outlet, createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { PageTransition } from "../src/components/app/PageTransition";

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
}

function setup() {
  const router = createMemoryRouter(
    [{ element: <PageTransition><Outlet /></PageTransition>, children: [{ path: "/topic/:slug", element: <Counter /> }] }],
    { initialEntries: ["/topic/a"] },
  );
  const view = render(<RouterProvider router={router} />);
  return { router, view };
}

describe("PageTransition", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("leaves the screen's picture out on a phone: taking it held every page change back there", () => {
    // The marker is what makes the browser picture the screen. A slow phone spent about a fifth of a second on it
    // at each page change; the new page still fades in.
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(max-width: 760px)" }));
    const { view } = setup();
    expect(view.container.querySelectorAll(".ui-page-mark")).toHaveLength(0);
    expect(screen.getByRole("button").closest(".ui-route-enter")).not.toBeNull();
  });

  it("keeps the picture on a wider screen", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    const { view } = setup();
    expect(view.container.querySelectorAll(".ui-page-mark")).toHaveLength(1);
  });

  it("starts the new page's fade at once on a phone, where no old picture has to lift away first", () => {
    const css = readFileSync("src/styles/system.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/@media \(max-width: 760px\)\s*\{\s*\.ui-route-enter\s*\{\s*animation-delay:\s*0s;/);
  });

  it("keeps the animated part to a small marker beside the page, never around it", () => {
    const { view } = setup();
    const marks = view.container.querySelectorAll(".ui-page-mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveAttribute("aria-hidden", "true");
    expect(marks[0]).toBeEmptyDOMElement();
    expect(screen.getByRole("button").closest(".ui-route-enter")).not.toBeNull();
  });

  it("opens a fresh page at each address, even when the same page shows both", async () => {
    const { router } = setup();
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("Count 1");
    await act(() => router.navigate("/topic/b"));
    expect(screen.getByRole("button")).toHaveTextContent("Count 0");
  });
});
