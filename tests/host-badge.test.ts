import { afterEach, describe, expect, it } from "vitest";
import { reserveHostBadge } from "../src/hostBadge";

describe("room for the host's badge", () => {
  afterEach(() => {
    document.querySelectorAll("script[data-nf-variant]").forEach((tag) => tag.remove());
    document.documentElement.classList.remove("host-badge");
  });

  it("is reserved where the host adds its badge to the page", () => {
    const tag = document.createElement("script");
    tag.dataset.nfVariant = "public";
    document.body.append(tag);
    reserveHostBadge();
    expect(document.documentElement.classList.contains("host-badge")).toBe(true);
  });

  it("is not reserved anywhere else, such as on this computer", () => {
    reserveHostBadge();
    expect(document.documentElement.classList.contains("host-badge")).toBe(false);
  });

  it("is not reserved for the site owner's own toolbar, which only they see", () => {
    const tag = document.createElement("script");
    tag.dataset.nfVariant = "owner-private";
    document.body.append(tag);
    reserveHostBadge();
    expect(document.documentElement.classList.contains("host-badge")).toBe(false);
  });
});
