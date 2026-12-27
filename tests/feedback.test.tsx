import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { ReportQuestion } from "../src/components/practice/ReportQuestion";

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

  it("sends the message to the feedback table and thanks the student", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    renderRoute("/feedback");
    write(MESSAGE);
    fireEvent.change(screen.getByLabelText("Email (optional, only if you want a reply)"), { target: { value: "a@b.co" } });
    send();

    expect(await screen.findByText("Thanks. Your message was sent.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, request] = fetchMock.mock.calls[0];
    // The address and key the tests are built with (vite.config.ts)
    expect(url).toBe("https://db.test/rest/v1/feedback");
    expect(request.method).toBe("POST");
    // return=minimal: the table can be written to but not read, so asking for the row back would be refused
    expect(request.headers).toEqual({ apikey: "test-key", "Content-Type": "application/json", Prefer: "return=minimal" });
    // Exactly the four fields the table accepts: one more and the database refuses the report
    expect(JSON.parse(request.body)).toEqual({
      topic: "Something isn't working",
      question: "",
      message: MESSAGE,
      email: "a@b.co",
    });
  });

  it("thanks a spam robot without storing what it sent", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = renderRoute("/feedback");
    write(MESSAGE);
    // People never see this field; robots fill in everything
    fireEvent.change(container.querySelector('input[name="bot-field"]')!, { target: { value: "buy now" } });
    send();
    expect(await screen.findByText("Thanks. Your message was sent.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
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

  it("says to come back later when the hour's messages are used up", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    renderRoute("/feedback");
    write(MESSAGE);
    send();
    expect(await screen.findByRole("alert")).toHaveTextContent("Repset is getting too many messages right now. Try again in an hour.");
    expect(screen.getByLabelText("Your message")).toHaveValue(MESSAGE);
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
});

describe("links to the feedback form", () => {
  it("lead to the form on the site from the page and the footer", () => {
    renderRoute("/about");
    const links = screen.getAllByRole("link", { name: /feedback/i });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/feedback");
  });

  it("from a test open in a new tab, so the test is not left, and name the question", () => {
    render(<ReportQuestion questionId="RW-0001" />);
    const link = screen.getByRole("link", { name: "Report a problem with this question" });
    expect(link).toHaveAttribute("href", "/feedback?question=RW-0001");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
