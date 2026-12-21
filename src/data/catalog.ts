import type { SectionType } from "./schemas/question-schema";

/**
 * What the homepage says about the question bank, kept apart from the questions themselves
 * so the homepage downloads none of them. tests/catalog.test.ts fails if this drifts from the banks.
 */
export const POOL_QUESTION_COUNT = 1140;

/** Topic questions plus the fixed R&W, Math and intro sets */
export const TOTAL_QUESTION_COUNT = 1291;

export const CATALOG_TOPICS: { slug: string; skill: string; section: SectionType }[] = [
  { slug: "area-and-volume", skill: "Area and volume", section: "math" },
  { slug: "circles", skill: "Circles", section: "math" },
  { slug: "equivalent-expressions", skill: "Equivalent expressions", section: "math" },
  { slug: "evaluating-statistical-claims-observational-studies-and-experiments", skill: "Evaluating statistical claims: observational studies and experiments", section: "math" },
  { slug: "inference-from-sample-statistics-and-margin-of-error", skill: "Inference from sample statistics and margin of error", section: "math" },
  { slug: "linear-equations-in-one-variable", skill: "Linear equations in one variable", section: "math" },
  { slug: "linear-equations-in-two-variables", skill: "Linear equations in two variables", section: "math" },
  { slug: "linear-functions", skill: "Linear functions", section: "math" },
  { slug: "linear-inequalities-in-one-or-two-variables", skill: "Linear inequalities in one or two variables", section: "math" },
  { slug: "lines-angles-and-triangles", skill: "Lines, angles, and triangles", section: "math" },
  { slug: "nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables", skill: "Nonlinear equations in one variable and systems of equations in two variables", section: "math" },
  { slug: "nonlinear-functions", skill: "Nonlinear functions", section: "math" },
  { slug: "one-variable-data-distributions-and-measures-of-center-and-spread", skill: "One-variable data: distributions and measures of center and spread", section: "math" },
  { slug: "percentages", skill: "Percentages", section: "math" },
  { slug: "probability-and-conditional-probability", skill: "Probability and conditional probability", section: "math" },
  { slug: "ratios-rates-proportional-relationships-and-units", skill: "Ratios, rates, proportional relationships, and units", section: "math" },
  { slug: "right-triangles-and-trigonometry", skill: "Right triangles and trigonometry", section: "math" },
  { slug: "systems-of-two-linear-equations-in-two-variables", skill: "Systems of two linear equations in two variables", section: "math" },
  { slug: "two-variable-data-models-and-scatterplots", skill: "Two-variable data: models and scatterplots", section: "math" },
  { slug: "boundaries", skill: "Boundaries", section: "rw" },
  { slug: "central-ideas-and-details", skill: "Central Ideas and Details", section: "rw" },
  { slug: "command-of-evidence", skill: "Command of Evidence", section: "rw" },
  { slug: "cross-text-connections", skill: "Cross-Text Connections", section: "rw" },
  { slug: "form-structure-and-sense", skill: "Form, Structure, and Sense", section: "rw" },
  { slug: "inferences", skill: "Inferences", section: "rw" },
  { slug: "rhetorical-synthesis", skill: "Rhetorical Synthesis", section: "rw" },
  { slug: "text-structure-and-purpose", skill: "Text Structure and Purpose", section: "rw" },
  { slug: "transitions", skill: "Transitions", section: "rw" },
  { slug: "words-in-context", skill: "Words in Context", section: "rw" },
];
