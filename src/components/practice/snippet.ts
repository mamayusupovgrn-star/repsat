import type { Question } from "../../data/schemas/question-schema";

const SIGNS: Record<string, string> = {
  pi: "π", circ: "°", cdot: "·", le: "≤", leq: "≤", ge: "≥", geq: "≥", pm: "±", ell: "ℓ", div: "÷", theta: "θ",
  beta: "β", times: "×", angle: "∠", neq: "≠", ne: "≠", triangle: "△", approx: "≈", ldots: "…", cong: "≅", sim: "∼", implies: "⇒",
  left: "", right: "",
};
const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Brackets around anything that is more than one number or letter, so a fraction or a root reads right */
const group = (part: string) => (/^[\w.π√]*$/.test(part.trim()) ? part.trim() : `(${part.trim()})`);

/** Math code as plain characters: \frac{x+1}{2} becomes (x+1)/2 */
export function plainMath(code: string): string {
  let text = code.replace(/\\(sin|cos|tan)\b/g, "$1").replace(/\\([a-zA-Z]+)/g, (all, name) => SIGNS[name] ?? all);
  // Innermost braces first, until nothing changes
  for (let before = ""; before !== text; ) {
    before = text;
    text = text
      .replace(/\\(?:text|overline|widehat)\s*\{([^{}]*)\}/g, "$1")
      .replace(/\\sqrt(?:\[(\d)\])?\s*\{([^{}]*)\}/g, (_, nth, root) => `${nth ? RAISED[Number(nth)] : ""}√${group(root)}`)
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, top, bottom) => `${group(top)}/${group(bottom)}`)
      .replace(/\^(?:\{\s*°\s*\}|°)/g, "°")
      .replace(/\^(?:\{(\d+)\}|(\d))/g, (_, many, one) => [...(many ?? one)].map((digit) => RAISED[Number(digit)]).join(""))
      .replace(/\^\{([^{}]*)\}/g, (_, power) => `^${group(power)}`)
      .replace(/_\{([^{}]*)\}/g, "$1");
  }
  return text.replace(/[\\{}]/g, "");
}

/** The start of a question on one line, for lists and labels */
export function snippet(question: Question, most = 90): string {
  // A blank to fill in is a row of underscores: ＿ holds its place while the marks around words are taken out.
  // \$ is a real dollar sign: ＄ holds its place while the $ marks around math are taken out. The $ of a price stays
  const raw = (question.passage ?? question.prompt)
    .replace(/^Text 1\s+/, "") // every pair of texts starts with this label
    .replace(/_{3,}/g, "＿")
    .replaceAll("\\$", "＄")
    .replace(/\$\$([^$]+)\$\$|\$([^$]*[^$\s])\$(?!\d)/g, "$1$2");
  const text = plainMath(raw).replace(/[*_]/g, "").replaceAll("＄", "$").replaceAll("＿", "____").replace(/\s+/g, " ").trim();
  // Cut after a whole word
  return text.length > most ? `${text.slice(0, most + 1).replace(/\s+\S*$/, "").slice(0, most).replace(/[\s.,;:]+$/, "")}…` : text;
}
