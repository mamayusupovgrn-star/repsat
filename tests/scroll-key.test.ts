import type { Location } from "react-router";
import { describe, expect, it } from "vitest";
import { scrollKey } from "../src/scroll-key";

// The router gives every freshly opened page the key "default"
const opened = (pathname: string) => ({ pathname, search: "", hash: "", state: null, key: "default" }) as Location;

describe("where a page's scroll position is kept", () => {
  it("two pages opened by address do not share one position", () => {
    expect(scrollKey(opened("/app"))).not.toBe(scrollKey(opened("/progress")));
  });

  it("a page keeps its own position", () => {
    expect(scrollKey(opened("/progress"))).toBe(scrollKey(opened("/progress")));
  });
});
