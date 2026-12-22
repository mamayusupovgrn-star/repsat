import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { ExamFooter } from "../src/components/exam/ExamFooter";
// The file as text, exactly as it is published
import formsPage from "../public/__forms.html?raw";

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const MESSAGE = "The answer key for this one looks wrong.";
const write = (text: string) => fireEvent.change(screen.getByLabelText("Your message"), { target: { value: text } });
const send = () => fireEvent.click(screen.getByRole("button", { name: "Send feedback" }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("feedback form", () => {
  it("opens with the question's ID filled in when it was reached from a question", () => {
    renderRoute("/feedback?question=math-circles-012");
    expect(screen.getByRole("heading", { level: 1, name: "Send feedback" })).toBeInTheDocument();
    expect(screen.getByLabelText("Question ID (optional)")).toHaveValue("math-circles-012");
    expect(screen.getByLabelText("What is it about?")).toHaveValue("A question looks wrong");
  });

  it("sends the message to the site's own form and thanks the student", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    renderRoute("/feedback");
    write(MESSAGE);
    fireEvent.change(screen.getByLabelText("Email (optional, only if you want a reply)"), { target: { value: "a@b.co" } });
    send();

    expect(await screen.findByText("Thanks. Your message was sent.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("/__forms.html");
    expect(request.method).toBe("POST");
    // Netlify reads form posts in this encoding only: JSON would be dropped
    expect(request.headers).toEqual({ "Content-Type": "application/x-www-form-urlencoded" });
    expect(Object.fromEntries(new URLSearchParams(request.body))).toEqual({
      "form-name": "feedback",
      "bot-field": "",
      topic: "Something isn't working",
      question: "",
      message: MESSAGE,
      email: "a@b.co",
    });
  });

  it.each([
    ["the server refuses it", () => Promise.resolve({ ok: false })],
    ["there is no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("keeps the message and says so when %s", async (_why, respond) => {
    vi.stubGlobal("fetch", vi.fn(respond));
    renderRoute("/feedback");
    write(MESSAGE);
    send();
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't send your message. Check your connection and try again.");
    expect(screen.getByLabelText("Your message")).toHaveValue(MESSAGE);
    expect(screen.getByRole("button", { name: "Send feedback" })).toBeEnabled();
  });

  it("does not send a blank message", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderRoute("/feedback");
    write("   ");
    send();
    expect(await screen.findByRole("alert")).toHaveTextContent("Write your message first.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("the copy Netlify reads when the site is published lists every field the form sends", () => {
    const { container } = renderRoute("/feedback");
    const sent = [...container.querySelector("form")!.elements].map((field) => field.getAttribute("name")).filter(Boolean);

    const page = new DOMParser().parseFromString(formsPage, "text/html");
    const form = page.querySelector('form[name="feedback"]')!;
    expect(form.getAttribute("data-netlify")).toBe("true");
    expect(form.getAttribute("netlify-honeypot")).toBe("bot-field");
    expect(form.hasAttribute("hidden")).toBe(true);
    expect([...form.querySelectorAll("[name]")].map((field) => field.getAttribute("name")).sort()).toEqual([...sent].sort());
  });
});

describe("links to the feedback form", () => {
  it("lead to the form on the site from the sidebar, the page and the footer", () => {
    renderRoute("/about");
    const links = screen.getAllByRole("link", { name: /feedback/i });
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const link of links) expect(link).toHaveAttribute("href", "/feedback");
  });

  it("from a test open in a new tab, so the test is not left, and name the question", () => {
    const nothing = () => {};
    render(
      <ExamFooter
        currentIndex={0}
        totalQuestions={2}
        isLocked={false}
        navigatorOpen={false}
        navigatorItems={[]}
        onToggleNavigator={nothing}
        onCloseNavigator={nothing}
        onSelectQuestion={nothing}
        onGoToCheckYourWork={nothing}
        onBack={nothing}
        onNext={nothing}
        questionId="RW-0001"
      />,
    );
    const link = screen.getByRole("link", { name: "Report an issue" });
    expect(link).toHaveAttribute("href", "/feedback?question=RW-0001");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
