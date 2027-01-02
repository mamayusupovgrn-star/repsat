import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { COMPLEMENT_STATEMENT, TRADEMARK_DISCLAIMER } from "../src/config/site";

describe("Stage 2 Smoke Test", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("slides one nav pill behind the links instead of drawing one inside each link", () => {
    render(
      <MemoryRouter initialEntries={["/progress"]}>
        <App />
      </MemoryRouter>,
    );
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const pills = nav.querySelectorAll(".a-nav-pill");
    expect(pills).toHaveLength(1);
    expect(pills[0].closest("a")).toBeNull();
    expect(nav.style.getPropertyValue("--i")).toBe("3");
  });

  it("shows the RepSAT mark alone at the top", () => {
    render(
      <MemoryRouter initialEntries={["/app"]}>
        <App />
      </MemoryRouter>,
    );
    const home = screen.getByRole("link", { name: "RepSAT home" });
    const mark = home.querySelector("svg.a-mark")!;
    // The R takes the color of the text around it, and only the arrow has its own
    const [letter, arrow] = mark.querySelectorAll("path");
    expect(mark.querySelector("rect")).toBeNull();
    expect(letter).toHaveAttribute("fill", "currentColor");
    expect(arrow).toHaveClass("a-arrow");
    // No name beside it: the link says it to screen readers
    expect(home.textContent).toBe("");
  });

  it("mounts /app with zero console errors and renders core branding and disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/app"]}>
        <App />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Primary" });
    for (const [name, href] of [
      ["Today", "/app"],
      ["Practice", "/practice"],
      ["Mistakes", "/mistakes"],
      ["Progress", "/progress"],
    ]) {
      expect(within(nav).getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(within(nav).getByRole("link", { name: "Today" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(screen.getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
