import { describe, expect, it } from "vitest";
import { mainFont } from "../src/config/early-font";

describe("the font the pages ask for early", () => {
  const built = [
    "assets/index-CrTcccW_.css",
    "assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2",
    "assets/archivo-vietnamese-wdth-normal-rJmnGBSt.woff2",
    "assets/archivo-latin-wdth-normal-DY7AcnAa.woff2",
    "assets/noto-serif-latin-400-normal-BSIjF0Pd.woff2",
    "assets/archivo-latin-wdth-normal-DY7AcnAa.woff",
  ];

  it("is the Latin part of the text font: the one nearly every word on the site is set in", () => {
    expect(mainFont(built)).toBe("assets/archivo-latin-wdth-normal-DY7AcnAa.woff2");
  });

  it("is nothing when the build has no such file, so the build can say so instead of asking for a wrong one", () => {
    expect(mainFont(built.filter((file) => !file.includes("archivo-latin-wdth")))).toBeUndefined();
  });
});
