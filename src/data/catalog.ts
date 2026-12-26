import type { SectionType } from "./schemas/question-schema";

/**
 * What the homepage says about the question bank, kept apart from the questions themselves
 * so the homepage downloads none of them. tests/catalog.test.ts fails if this drifts from the banks.
 */
export const POOL_QUESTION_COUNT = 2733;

/** Topic questions plus the fixed R&W, Math and intro sets */
export const TOTAL_QUESTION_COUNT = 2884;

export const CATALOG_TOPICS: { slug: string; skill: string; section: SectionType; count: number }[] = [
  { slug: "area-and-volume", skill: "Area and volume", section: "math", count: 74 },
  { slug: "circles", skill: "Circles", section: "math", count: 74 },
  { slug: "equivalent-expressions", skill: "Equivalent expressions", section: "math", count: 101 },
  { slug: "evaluating-statistical-claims-observational-studies-and-experiments", skill: "Evaluating statistical claims: observational studies and experiments", section: "math", count: 74 },
  { slug: "inference-from-sample-statistics-and-margin-of-error", skill: "Inference from sample statistics and margin of error", section: "math", count: 74 },
  { slug: "linear-equations-in-one-variable", skill: "Linear equations in one variable", section: "math", count: 76 },
  { slug: "linear-equations-in-two-variables", skill: "Linear equations in two variables", section: "math", count: 76 },
  { slug: "linear-functions", skill: "Linear functions", section: "math", count: 76 },
  { slug: "linear-inequalities-in-one-or-two-variables", skill: "Linear inequalities in one or two variables", section: "math", count: 76 },
  { slug: "lines-angles-and-triangles", skill: "Lines, angles, and triangles", section: "math", count: 74 },
  { slug: "nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables", skill: "Nonlinear equations in one variable and systems of equations in two variables", section: "math", count: 110 },
  { slug: "nonlinear-functions", skill: "Nonlinear functions", section: "math", count: 100 },
  { slug: "one-variable-data-distributions-and-measures-of-center-and-spread", skill: "One-variable data: distributions and measures of center and spread", section: "math", count: 74 },
  { slug: "percentages", skill: "Percentages", section: "math", count: 76 },
  { slug: "probability-and-conditional-probability", skill: "Probability and conditional probability", section: "math", count: 76 },
  { slug: "ratios-rates-proportional-relationships-and-units", skill: "Ratios, rates, proportional relationships, and units", section: "math", count: 74 },
  { slug: "right-triangles-and-trigonometry", skill: "Right triangles and trigonometry", section: "math", count: 75 },
  { slug: "systems-of-two-linear-equations-in-two-variables", skill: "Systems of two linear equations in two variables", section: "math", count: 77 },
  { slug: "two-variable-data-models-and-scatterplots", skill: "Two-variable data: models and scatterplots", section: "math", count: 74 },
  { slug: "boundaries", skill: "Boundaries", section: "rw", count: 141 },
  { slug: "central-ideas-and-details", skill: "Central Ideas and Details", section: "rw", count: 123 },
  { slug: "command-of-evidence", skill: "Command of Evidence", section: "rw", count: 110 },
  { slug: "cross-text-connections", skill: "Cross-Text Connections", section: "rw", count: 118 },
  { slug: "form-structure-and-sense", skill: "Form, Structure, and Sense", section: "rw", count: 151 },
  { slug: "inferences", skill: "Inferences", section: "rw", count: 113 },
  { slug: "rhetorical-synthesis", skill: "Rhetorical Synthesis", section: "rw", count: 116 },
  { slug: "text-structure-and-purpose", skill: "Text Structure and Purpose", section: "rw", count: 116 },
  { slug: "transitions", skill: "Transitions", section: "rw", count: 116 },
  { slug: "words-in-context", skill: "Words in Context", section: "rw", count: 118 },
];
