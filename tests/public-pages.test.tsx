import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { COMPLEMENT_STATEMENT, TRADEMARK_DISCLAIMER } from "../src/config/site";

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe("Public Pages & Routing", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders homepage with hero, all 3 module cards, rehearse strip, and footer disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/");

    expect(
      screen.getByRole("heading", { level: 1, name: "One More Run." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start Intro Run — 4 Questions" }),
    ).toHaveAttribute("href", "/run/intro");

    expect(
      screen.getByRole("heading", { level: 3, name: "Intro Mini-Run" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Reading & Writing Module",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Math Module" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: "What You'll Rehearse" }),
    ).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("switches timing mode between Timed Mode (Standard) and Untimed Mode and updates module links", () => {
    renderRoute("/");

    const timedRadio = screen.getByRole("radio", {
      name: "Timed Mode (Standard)",
    });
    const untimedRadio = screen.getByRole("radio", { name: "Untimed Mode" });

    expect(timedRadio).toHaveAttribute("aria-checked", "true");
    expect(untimedRadio).toHaveAttribute("aria-checked", "false");

    expect(screen.getByText("27 Questions · 32:00")).toBeInTheDocument();
    expect(screen.getByText("22 Questions · 35:00")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start Intro Run" }),
    ).toHaveAttribute("href", "/run/intro");
    expect(
      screen.getByRole("link", { name: "Start R&W Module" }),
    ).toHaveAttribute("href", "/run/rw?mode=timed");
    expect(
      screen.getByRole("link", { name: "Start Math Module" }),
    ).toHaveAttribute("href", "/run/math?mode=timed");

    fireEvent.click(untimedRadio);

    expect(timedRadio).toHaveAttribute("aria-checked", "false");
    expect(untimedRadio).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("27 Questions · Untimed")).toBeInTheDocument();
    expect(screen.getByText("22 Questions · Untimed")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start Intro Run" }),
    ).toHaveAttribute("href", "/run/intro");
    expect(
      screen.getByRole("link", { name: "Start R&W Module" }),
    ).toHaveAttribute("href", "/run/rw?mode=untimed");
    expect(
      screen.getByRole("link", { name: "Start Math Module" }),
    ).toHaveAttribute("href", "/run/math?mode=untimed");
  });

  it("renders /about with exact heading, inline notice, and footer disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/about");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "About RepSAT & How It Works",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Open-Source Notices" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/THIRD_PARTY_NOTICES\.txt/)).toBeInTheDocument();

    const disclaimers = screen.getAllByText(TRADEMARK_DISCLAIMER);
    expect(disclaimers.length).toBeGreaterThanOrEqual(2);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders /privacy with Netlify and Google Form disclosures and without zero tracking claim", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = renderRoute("/privacy");

    expect(
      screen.getByRole("heading", { level: 1, name: "Privacy Note" }),
    ).toBeInTheDocument();

    const pageText = container.textContent ?? "";
    expect(pageText).toMatch(/Netlify/i);
    expect(pageText).toMatch(/Google Form/i);
    expect(pageText).not.toMatch(/zero tracking/i);
    expect(pageText).not.toMatch(/100% browser-only/i);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders /terms with exact heading and footer disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/terms");

    expect(
      screen.getByRole("heading", { level: 1, name: "Terms of Use" }),
    ).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders NotFoundPage on unknown routes with a link back to / and footer disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/does-not-exist");

    expect(
      screen.getByRole("heading", { level: 1, name: "Page Not Found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Return to Home" }),
    ).toHaveAttribute("href", "/");

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders SavedRunReviewPage missing-run fallback cleanly without hitting 404", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/review/sample-run-1");

    expect(
      screen.getByRole("heading", { level: 1, name: "Saved run not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "This practice run is no longer stored in this browser. Practice history is saved locally on this device only.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Home" }),
    ).toHaveAttribute("href", "/");
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
