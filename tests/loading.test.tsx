import { render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, type RouteObject } from "react-router";
import { RouterProvider } from "react-router/dom";
import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import { prerenderIndexHtml } from "../src/prerender";
import { routes } from "../src/routes";

describe("what shows while the site loads", () => {
  it("the page as sent has the RepSAT mark waiting beside the empty app", () => {
    for (const html of [indexHtml, prerenderIndexHtml(indexHtml)]) {
      const page = new DOMParser().parseFromString(html, "text/html");
      // The stylesheet shows it only while #root has nothing in it
      const opening = page.querySelector("#root ~ .w-open");
      expect(opening?.getAttribute("role")).toBe("status");
      expect(opening?.getAttribute("aria-label")).toBe("Loading RepSAT");
      expect(opening?.querySelectorAll("svg")).toHaveLength(1);
      expect(html).not.toMatch(/Repset/);
    }
  });

  it("going to a page that is still downloading shows the logo until it arrives", async () => {
    let arrive!: (page: { Component: () => React.JSX.Element }) => void;
    const download = new Promise<{ Component: () => React.JSX.Element }>((resolve) => (arrive = resolve));
    const children: RouteObject[] = [
      { path: "/", element: <p>Home</p> },
      { path: "*", lazy: () => download },
    ];
    const router = createMemoryRouter([{ ...routes[0], children } as RouteObject]);
    render(<RouterProvider router={router} />);
    expect(screen.queryByRole("status")).toBeNull();

    void router.navigate("/practice");
    expect((await screen.findByRole("status")).textContent).toBe("Loading…");

    arrive({ Component: () => <p>Practice</p> });
    await screen.findByText("Practice");
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });
});
