import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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

describe("the test's top bar on phones", () => {
  // jsdom has no layout, so these pin the class tokens the layout hangs on. The layout itself (two rows and
  // 88px below 600px, one 56px row from 600px to 767px) can only be measured in a real browser.
  function renderTimedRun() {
    render(
      <MemoryRouter initialEntries={["/run/rw?mode=timed"]}>
        <App />
      </MemoryRouter>,
    );
  }

  // Below 768px the timer's button is an eye icon only: its word shows from 768px up, and the button's
  // name comes from its aria-label at every width.
  it("keeps the words of the Hide and Show timer buttons for wider screens", () => {
    renderTimedRun();

    const hide = screen.getByRole("button", { name: "Hide timer" });
    expect(hide.querySelector("span")).toHaveTextContent("Hide");
    expect(hide.querySelector("span")).toHaveClass("max-md:sr-only");

    fireEvent.click(hide);
    const show = screen.getByRole("button", { name: "Show timer" });
    expect(show.querySelector("span")).toHaveTextContent("Show Timer");
    expect(show.querySelector("span")).toHaveClass("max-md:sr-only");
  });

  it("names the icon-only timer button on hover, like the buttons beside it", () => {
    renderTimedRun();

    const hide = screen.getByRole("button", { name: "Hide timer" });
    expect(hide).toHaveAttribute("title", "Hide timer");

    fireEvent.click(hide);
    expect(screen.getByRole("button", { name: "Show timer" })).toHaveAttribute("title", "Show timer");
  });

  // Below 600px the eye sits in the row of buttons. Hide and Show are two separate buttons, so both need
  // the class that puts them there, or the bar grows and the button jumps when the timer is hidden.
  it("puts the Show button in the same row as the Hide button", () => {
    renderTimedRun();

    const hide = screen.getByRole("button", { name: "Hide timer" });
    expect(hide).toHaveClass("max-[37.5rem]:order-2");

    fireEvent.click(hide);
    expect(screen.getByRole("button", { name: "Show timer" })).toHaveClass("max-[37.5rem]:order-2");
  });

  // The breakpoints are in rem, which follows the browser's default font size, but everything in the bar
  // is sized in px. With a small default font the one-row band would start below 600 real pixels, where
  // the row does not fit, so the row may only stop wrapping from 600px.
  it("trims the row of buttons below 360 real pixels", () => {
    render(
      <MemoryRouter initialEntries={["/run/math?mode=timed"]}>
        <App />
      </MemoryRouter>,
    );

    // Five buttons only fit a 320px phone with Directions narrower, no chevron and tighter gaps. That is a
    // fit in px, so its edge is in px as well.
    const directions = screen.getByRole("button", { name: "Directions" });
    expect(directions).toHaveClass("max-[360px]:px-2");
    expect(directions.querySelector("svg")).toHaveClass("max-[360px]:hidden");

    const tools = screen.getByRole("button", { name: "Exit Test" }).parentElement!;
    expect(tools).toHaveClass("max-[360px]:gap-0.5");
    expect(tools).toHaveClass("min-[360px]:max-md:gap-1");
  });

  it("lets the single row stop wrapping only from 600 real pixels", () => {
    renderTimedRun();

    const row = document.querySelector("header")!.firstElementChild!;
    expect(row).toHaveClass("flex-wrap");
    expect(row).toHaveClass("min-[37.5rem]:min-[600px]:max-md:flex-nowrap");
  });
});
