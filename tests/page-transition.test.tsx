import { act, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
