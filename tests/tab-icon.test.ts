import { expect, it } from "vitest";
import page from "../index.html?raw";
import icon from "../public/favicon.svg?raw";
import { ARROW, LETTER } from "../src/components/app/mark";

// Browsers keep a tab's icon by its address, so a new drawing at the old address is never seen. When this
// fails because the icon changed, put the new value in index.html.
it("gives the tab icon a new address whenever its drawing changes", async () => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(icon.replaceAll("\r\n", "\n")));
  const version = [...new Uint8Array(digest)].slice(0, 4).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  expect(page).toContain(`href="/favicon.svg?v=${version}"`);
});

it("draws the same mark in the tab, on the opening screen and in the app", () => {
  for (const copy of [page, icon]) {
    expect(copy).toContain(LETTER);
    expect(copy).toContain(ARROW);
  }
});
