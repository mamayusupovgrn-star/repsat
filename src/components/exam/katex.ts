import type Katex from "katex";

// The code that draws math is a third of the app's download, and most pages show none:
// src/page-questions.ts loads it before a page with math opens

let katex: typeof Katex | undefined;
let loading: Promise<void> | undefined;

export const mathCode = () => katex;

/** Returns undefined when it is here already, so a page needn't wait */
export function loadMath(): Promise<void> | undefined {
  if (katex) return undefined;
  return (loading ??= import("katex").then(
    (module) => void (katex = module.default),
    (error) => {
      loading = undefined; // the next page asks again
      throw error;
    },
  ));
}
