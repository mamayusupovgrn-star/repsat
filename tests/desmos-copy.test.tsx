import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";

// The build's own setting is empty in tests (vite.config.ts), so each test chooses the key it runs with
const setting = vi.hoisted(() => ({ key: "test-desmos-key" }));
vi.mock("../src/config/desmos", () => ({
  get DESMOS_KEY() {
    return setting.key;
  },
  get CALCULATOR_NAME() {
    return setting.key ? "Graphing Calculator" : "Scientific Calculator";
  },
}));

import { AboutPage } from "../src/pages/AboutPage";
import { RunPage } from "../src/pages/RunPage";
import { PrivacyPage } from "../src/pages/PrivacyPage";
import { pressStart } from "./press-start";

function page(element: React.ReactElement, path = "/") {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path.split("?")[0]} element={element} />
        <Route path="*" element={<div>Elsewhere</div>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

describe("what the site says about the Desmos calculator", () => {
  beforeEach(() => {
    setting.key = "test-desmos-key";
  });

  afterEach(() => {
    cleanup();
    document
      .querySelectorAll('script[src^="https://www.desmos.com/api/"]')
      .forEach((script) => script.dispatchEvent(new Event("error")));
  });

  it("Privacy names Desmos and says when it is contacted", () => {
    page(<PrivacyPage />);

    const services = screen.getByRole("heading", { name: "External Services" }).closest("section")!;
    expect(services).toHaveTextContent(/Desmos/);
    expect(services).toHaveTextContent(/only when you open the calculator/);
    expect(services).toHaveTextContent(/your IP address/);
  });

  it("Privacy leaves Desmos out on a build that doesn't use it", () => {
    setting.key = "";
    page(<PrivacyPage />);

    expect(document.body).not.toHaveTextContent(/Desmos/);
  });

  it("About credits Desmos for the graphing calculator", () => {
    page(<AboutPage />);

    expect(document.body).toHaveTextContent(/Desmos graphing calculator/);
    expect(document.body).not.toHaveTextContent(/entirely in your browser/);
  });

  it("About says nothing of Desmos on a build that doesn't use it", () => {
    setting.key = "";
    page(<AboutPage />);

    expect(document.body).not.toHaveTextContent(/Desmos/);
    expect(document.body).toHaveTextContent(/scientific calculator/);
  });

  it("a Math test opens the graphing calculator and its directions name it", () => {
    page(<RunPage runType="math" />, "/run/math?mode=untimed");

    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    expect(screen.getByRole("region", { name: "Graphing Calculator" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Directions/ }));
    expect(document.body).toHaveTextContent(/built-in Graphing Calculator and Reference Sheet/);
  });
});
