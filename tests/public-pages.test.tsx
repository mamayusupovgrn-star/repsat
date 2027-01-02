import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { COMPLEMENT_STATEMENT, TRADEMARK_DISCLAIMER } from "../src/config/site";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../src/data/catalog";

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

  it("opens /practice on the skills, with the other ways to practice one click away", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/practice");

    expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument();
    const tabs = screen.getByRole("navigation", { name: "Ways to practice" });
    expect(within(tabs).getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "true");
    for (const name of ["Reading and Writing", "Math"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }

    for (const [tab, heading] of [
      ["Modules", "Full modules"],
      ["Full test", "Full practice test"],
      ["Build", "Build a test"],
    ]) {
      fireEvent.click(within(tabs).getByRole("link", { name: tab }));
      expect(within(tabs).getByRole("link", { name: tab })).toHaveAttribute("aria-current", "true");
      expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
      // One way at a time
      expect(screen.queryByRole("heading", { level: 2, name: "Reading and Writing" })).toBeNull();
    }

    // Timing and tool demos now live on How It Works
    expect(
      screen.queryByRole("heading", { level: 2, name: "Tools From Test Day" }),
    ).toBeNull();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    // The daily question had no link from any page a search engine could read
    expect(within(footer).getByRole("link", { name: "Daily question" })).toHaveAttribute("href", "/daily");
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("switches full modules between Timed Mode (Standard) and Untimed Mode and updates the set links", () => {
    renderRoute("/practice#modules");

    const timedRadio = screen.getByRole("radio", { name: "Timed Mode (Standard)" });
    const untimedRadio = screen.getByRole("radio", { name: "Untimed Mode" });

    expect(timedRadio).toHaveAttribute("aria-checked", "true");
    expect(untimedRadio).toHaveAttribute("aria-checked", "false");
    const modules = screen.getByRole("region", { name: "Full modules" });
    expect(within(modules).getAllByText("27 questions · 32 min")).toHaveLength(3);
    expect(within(modules).getAllByText("22 questions · 35 min")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Start the intro tour" })).toHaveAttribute("href", "/run/intro");
    expect(screen.getByRole("link", { name: "Start R&W Set 1" })).toHaveAttribute("href", "/run/rw?mode=timed");
    expect(screen.getByRole("link", { name: "Start Math Set 1" })).toHaveAttribute("href", "/run/math?mode=timed");

    fireEvent.click(untimedRadio);

    expect(timedRadio).toHaveAttribute("aria-checked", "false");
    expect(untimedRadio).toHaveAttribute("aria-checked", "true");
    expect(within(modules).getAllByText("27 questions · untimed")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Start the intro tour" })).toHaveAttribute("href", "/run/intro");
    expect(screen.getByRole("link", { name: "Start R&W Set 1" })).toHaveAttribute("href", "/run/rw?mode=untimed");
    expect(screen.getByRole("link", { name: "Start Math Set 1" })).toHaveAttribute("href", "/run/math?mode=untimed");
  });

  it("gives every set of each section its own start link", () => {
    renderRoute("/practice#modules");

    expect(screen.getByRole("link", { name: "Start R&W Set 2" })).toHaveAttribute("href", "/run/rw?mode=timed&module=2");
    expect(screen.getByRole("link", { name: "Start Math Set 3" })).toHaveAttribute("href", "/run/math?mode=timed&module=3");

    fireEvent.click(screen.getByRole("radio", { name: "Untimed Mode" }));
    expect(screen.getByRole("link", { name: "Start R&W Set 2" })).toHaveAttribute("href", "/run/rw?mode=untimed&module=2");
  });

  it("describes the question bank the About page's visitor will actually find", () => {
    renderRoute("/about");
    const text = document.body.textContent ?? "";
    const math = CATALOG_TOPICS.filter((topic) => topic.section === "math").length;

    expect(text).toContain(`All ${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} questions are original`);
    expect(text).toContain(
      `${POOL_QUESTION_COUNT.toLocaleString("en-US")} of them are grouped into ${CATALOG_TOPICS.length} skills (${math} Math, ${CATALOG_TOPICS.length - math} Reading & Writing)`,
    );
    expect(text).toMatch(/Mistakes list/);
    expect(text).toMatch(/daily question/i);
  });

  it("no longer describes the first version on the About page", () => {
    renderRoute("/about");
    const text = document.body.textContent ?? "";

    expect(text).not.toMatch(/49 questions/);
    expect(text).not.toMatch(/V1/);
    expect(text).not.toMatch(/one\s+original 27-question/);
  });

  it("promises no backup file on the About page", () => {
    renderRoute("/about");
    expect(document.body.textContent).not.toMatch(/backup/i);
  });

  it("never says the old name on the About page", () => {
    renderRoute("/about");
    expect(document.body.textContent).not.toMatch(/Repset/);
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
      screen.getByRole("heading", { level: 2, name: "Tools From Test Day" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/THIRD_PARTY_NOTICES\.txt/)).toBeInTheDocument();

    const disclaimers = screen.getAllByText(TRADEMARK_DISCLAIMER);
    expect(disclaimers.length).toBeGreaterThanOrEqual(2);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(TRADEMARK_DISCLAIMER)).toBeInTheDocument();
    expect(within(footer).getByText(COMPLEMENT_STATEMENT)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders /privacy with hosting and feedback form disclosures and without zero tracking claim", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = renderRoute("/privacy");

    expect(
      screen.getByRole("heading", { level: 1, name: "Privacy Note" }),
    ).toBeInTheDocument();

    const pageText = container.textContent ?? "";
    expect(pageText).toMatch(/hosted on Vercel/);
    expect(pageText).not.toMatch(/Netlify/i);
    expect(pageText).toMatch(/Feedback form/);
    // Said on a build with no accounts too: the form uses the database either way
    expect(pageText).toMatch(/stored in RepSAT's database, which Supabase runs/);
    expect(pageText).toMatch(/your IP address/);
    expect(pageText).not.toMatch(/Google Form/i);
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
      screen.getByRole("heading", { level: 1, name: "Saved test not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "This practice test is no longer stored in this browser. Practice history is saved locally on this device only.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Today" }),
    ).toHaveAttribute("href", "/app");
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
