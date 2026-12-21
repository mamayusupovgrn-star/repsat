import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { prerenderIndexHtml, renderHomePage } from "../src/prerender";
import { routes } from "../src/routes";

describe("homepage built ahead of time", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("is taken over in the browser without a mismatch, even on a later day than the build", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T10:00:00"));
    const container = document.createElement("div");
    container.innerHTML = renderHomePage();
    document.body.append(container);
    expect(container.textContent).toContain("Plan your reps");

    vi.setSystemTime(new Date("2027-02-14T18:30:00"));
    const errors: unknown[] = [];
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <RouterProvider router={createMemoryRouter(routes)} />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(errors).toEqual([]);
    // The dated planner fills in after taking over, for the visitor's day
    const select = container.querySelector<HTMLSelectElement>(".l-planner select");
    expect(select?.value.startsWith("2027-")).toBe(true);
    act(() => root.unmount());
  });

  it("writes the homepage into index.html and empties it on every other address", () => {
    const html = prerenderIndexHtml(
      '<html><head><title>x</title></head><body><div id="root"></div><script type="module" src="/main.js"></script></body></html>',
    );
    const page = new DOMParser().parseFromString(html, "text/html");
    expect(page.getElementById("root")?.textContent).toContain("Open the app");
    const [theme, clear] = [...page.querySelectorAll("script:not([src])")].map((s) => s.textContent ?? "");
    expect(theme).toContain("repsat:v1:theme");
    expect(clear).toContain('location.pathname!=="/"');
    expect(() => prerenderIndexHtml("<body></body>")).toThrow(/root/);
  });
});
