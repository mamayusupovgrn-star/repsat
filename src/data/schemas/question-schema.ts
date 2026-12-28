export type SectionType = "rw" | "math";
export type RunType = "intro" | "rw" | "math";
export type DifficultyLevel = "easy" | "medium" | "hard";
export type QuestionType = "mcq" | "grid-in";

export type RWDomain =
  | "Craft and Structure"
  | "Information and Ideas"
  | "Standard English Conventions"
  | "Expression of Ideas";

export type MathDomain =
  | "Algebra"
  | "Advanced Math"
  | "Problem-Solving and Data Analysis"
  | "Geometry and Trigonometry";

export interface QuestionChoice {
  id: "A" | "B" | "C" | "D";
  text: string;
}

export interface QuestionAsset {
  id: string;
  kind: "svg" | "table";
  title: string;
  altText: string;
  zoomable: boolean;
  /** Inline trusted SVG markup authored in repo (when kind === "svg") */
  svgMarkup?: string;
  /** Structured semantic table data (when kind === "table") */
  tableData?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
}

export interface GridInAnswerSpec {
  /** Exact canonical value as simplified integer or fraction string, e.g. "1/2", "-1/3", "14" */
  exactRational?: string;
  /** Explicit accepted decimal/truncated strings for repeating or irrational-truncated answers */
  acceptedDecimals: string[];
  /** Human-readable display form shown on the review screen, e.g. "1/2 (or 0.5)" */
  displayAnswer: string;
  /** Optional multiple valid roots/solutions */
  alternativeRationals?: string[];
}

export interface BaseQuestion {
  id: string;
  section: SectionType;
  domain: RWDomain | MathDomain;
  /** The slug of its skill, in the numbered sets. In a skill's own file, the file says it. */
  skill?: string;
  difficulty: DifficultyLevel;
  type: QuestionType;
  prompt: string;
  passage?: string;
  assets?: QuestionAsset[];
  explanation: string;
}

export interface McqQuestion extends BaseQuestion {
  type: "mcq";
  choices: [QuestionChoice, QuestionChoice, QuestionChoice, QuestionChoice];
  correctAnswer: "A" | "B" | "C" | "D";
}

export interface GridInQuestion extends BaseQuestion {
  section: "math";
  type: "grid-in";
  acceptedAnswers: GridInAnswerSpec;
}

export type Question = McqQuestion | GridInQuestion;

type InfoFields = "id" | "section" | "domain" | "skill" | "difficulty" | "type";

/** What is known about every question without downloading its text: enough to pick, count and grade it */
export type QuestionInfo = (
  | Pick<McqQuestion, InfoFields | "correctAnswer">
  | Pick<GridInQuestion, InfoFields | "acceptedAnswers">
) & {
  /** Practice questions much like this one: the same Math question with other numbers, or a text on the same subject */
  like?: string[];
};

export interface QuestionBank {
  bankId: RunType;
  version: string;
  title: string;
  defaultDurationSeconds: number | null;
  questions: Question[];
}

export type BankInfo = Omit<QuestionBank, "questions"> & { questions: QuestionInfo[] };
