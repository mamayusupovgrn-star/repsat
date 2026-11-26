import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router";
import App from "../src/App";

describe("Stage 1 Smoke Test", () => {
  it("renders the foundation verification heading", () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(
      screen.getByText("RepSAT V1 — Foundation Verification"),
    ).toBeInTheDocument();
  });

  it("renders the primary slogan", () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(screen.getByText("One More Run.")).toBeInTheDocument();
  });

  it("renders the trademark disclaimer", () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(
      screen.getByText(
        "SAT® is a registered trademark of the College Board. Bluebook™ is a trademark of the College Board. RepSAT is an independent product and is not affiliated with, endorsed by, or sponsored by the College Board.",
      ),
    ).toBeInTheDocument();
  });

  it("displays the Math.js exact fraction result 5/4", () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(screen.getByText("5/4")).toBeInTheDocument();
  });

  it("renders non-empty KaTeX markup", () => {
    const { container } = render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    const katexElements = container.querySelectorAll(".katex");
    expect(katexElements.length).toBeGreaterThan(0);
    expect(katexElements[0].innerHTML.length).toBeGreaterThan(0);
  });

  it("renders with zero console errors", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
