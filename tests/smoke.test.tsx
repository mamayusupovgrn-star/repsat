import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { BrowserRouter } from "react-router";
import App from "../src/App";
import { COMPLEMENT_STATEMENT, TRADEMARK_DISCLAIMER } from "../src/config/site";

describe("Stage 2 Smoke Test", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("mounts / with zero console errors and renders core branding and disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Primary" });
    for (const [name, href] of [
      ["Today", "/"],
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
