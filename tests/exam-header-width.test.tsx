import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";

afterEach(cleanup);

describe("the test's top bar at tablet width", () => {
  // jsdom has no layout, so this pins the breakpoint: with their labels, the three buttons need about
  // 1,100px to share a row with the title and the timer. Below 1,280px they are icons with hidden labels.
  it.each(["Calculator", "Reference Sheet", "Exit Test"])("shows the %s label on wide screens only", (name) => {
    render(
      <MemoryRouter initialEntries={["/run/math"]}>
        <App />
      </MemoryRouter>,
    );

    const label = screen.getByRole("button", { name }).querySelector("span")!;
    expect(label).toHaveTextContent(name);
    expect(label).toHaveClass("max-xl:sr-only");
  });
});
