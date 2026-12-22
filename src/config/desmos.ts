// Its own setting, like the feedback ones (config/feedback.ts): a build without it keeps the built-in calculator.

/** Desmos's key for the graphing calculator. Not a secret: it is part of the address the browser loads the calculator from */
export const DESMOS_KEY = import.meta.env.VITE_DESMOS_KEY ?? "";
/** What the Math directions call the calculator this build opens */
export const CALCULATOR_NAME = DESMOS_KEY ? "Graphing Calculator" : "Scientific Calculator";
