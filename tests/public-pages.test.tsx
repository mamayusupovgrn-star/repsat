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

  it("renders /practice with the run picker as its heading, all 3 module cards, and footer disclaimer", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/practice");

    expect(
      screen.getByRole("heading", { level: 1, name: "Choose a Practice Run" }),
    ).toBeInTheDocument();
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

    // Timing and tool demos now live on How It Works
    expect(
      screen.queryByRole("heading", { level: 2, name: "What You'll Rehearse" }),
    ).toBeNull();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("switches timing mode between Timed Mode (Standard) and Untimed Mode and updates module links", () => {
    renderRoute("/practice");

    const timedRadio = screen.getByRole("radio", {
      name: "Timed Mode (Standard)",
    });
    const untimedRadio = screen.getByRole("radio", { name: "Untimed Mode" });

    expect(timedRadio).toHaveAttribute("aria-checked", "true");
    expect(untimedRadio).toHaveAttribute("aria-checked", "false");

    expect(screen.getByText("27 questions · 32 min")).toBeInTheDocument();
    expect(screen.getByText("22 questions · 35 min")).toBeInTheDocument();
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
    expect(screen.getByText("27 questions · untimed")).toBeInTheDocument();
    expect(screen.getByText("22 questions · untimed")).toBeInTheDocument();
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

  it("switches practice sets between Set 1, Set 2, and Set 3 independently for R&W and Math", () => {
    renderRoute("/practice");

    const rwSetGroup = screen.getByRole("radiogroup", {
      name: "Reading & Writing Module practice set",
    });
    const mathSetGroup = screen.getByRole("radiogroup", {
      name: "Math Module practice set",
    });

    fireEvent.click(within(rwSetGroup).getByRole("radio", { name: "Set 2" }));
    fireEvent.click(within(mathSetGroup).getByRole("radio", { name: "Set 3" }));

    expect(
      screen.getByRole("link", { name: "Start R&W Module" }),
    ).toHaveAttribute("href", "/run/rw?mode=timed&module=2");
    expect(
      screen.getByRole("link", { name: "Start Math Module" }),
    ).toHaveAttribute("href", "/run/math?mode=timed&module=3");

    fireEvent.click(screen.getByRole("radio", { name: "Untimed Mode" }));
    expect(
      screen.getByRole("link", { name: "Start R&W Module" }),
    ).toHaveAttribute("href", "/run/rw?mode=untimed&module=2");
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
    expect(
      screen.getByRole("heading", { level: 2, name: "What You'll Rehearse" }),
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
