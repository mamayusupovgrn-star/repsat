import type { MathDomain, RWDomain } from "./question-schema";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface ValidateBankOptions {
  strictCount?: boolean;
}

const RW_DOMAINS: ReadonlySet<RWDomain> = new Set([
  "Craft and Structure",
  "Information and Ideas",
  "Standard English Conventions",
  "Expression of Ideas",
]);

const MATH_DOMAINS: ReadonlySet<MathDomain> = new Set([
  "Algebra",
  "Advanced Math",
  "Problem-Solving and Data Analysis",
  "Geometry and Trigonometry",
]);

const DIFFICULTIES = new Set(["easy", "medium", "hard"]);
const CHOICE_IDS = ["A", "B", "C", "D"] as const;

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

function isValidRationalString(value: string): boolean {
  const trimmed = value.trim();
  if (!/^-?\d+(?:\/-?\d+)?$/.test(trimmed)) {
    return false;
  }
  const parts = trimmed.split("/");
  if (parts.length === 2) {
    try {
      const den = BigInt(parts[1]);
      return den !== 0n;
    } catch {
      return false;
    }
  }
  return true;
}

function isValidGridInDecimalEntry(value: string): boolean {
  if (typeof value !== "string" || value.length === 0) {
    return false;
  }
  if (!/^-?[0-9.]+$/.test(value)) {
    return false;
  }
  if (!/[0-9]/.test(value)) {
    return false;
  }
  const dotCount = (value.match(/\./g) ?? []).length;
  if (dotCount > 1) {
    return false;
  }
  const maxLength = value.startsWith("-") ? 6 : 5;
  return value.length <= maxLength;
}

export function validateQuestionBank(
  raw: unknown,
  options: ValidateBankOptions = {},
): ValidationResult {
  const { strictCount = false } = options;
  const issues: ValidationIssue[] = [];

  if (!isRecord(raw)) {
    issues.push({ path: "$", message: "Question bank must be a JSON object." });
    return { valid: false, issues };
  }

  const bankId = raw.bankId;
  if (bankId !== "intro" && bankId !== "rw" && bankId !== "math") {
    issues.push({
      path: "bankId",
      message: 'bankId must be one of "intro", "rw", or "math".',
    });
  }

  if (!isNonEmptyString(raw.version)) {
    issues.push({ path: "version", message: "version must be a non-empty string." });
  }

  if (!isNonEmptyString(raw.title)) {
    issues.push({ path: "title", message: "title must be a non-empty string." });
  }

  if (bankId === "intro") {
    if (raw.defaultDurationSeconds !== null) {
      issues.push({
        path: "defaultDurationSeconds",
        message: "Intro Mini-Run defaultDurationSeconds must be null.",
      });
    }
  } else if (bankId === "rw" || bankId === "math") {
    if (
      typeof raw.defaultDurationSeconds !== "number" ||
      !Number.isFinite(raw.defaultDurationSeconds) ||
      raw.defaultDurationSeconds <= 0
    ) {
      issues.push({
        path: "defaultDurationSeconds",
        message: "Full module defaultDurationSeconds must be a positive number.",
      });
    }
  }

  if (!Array.isArray(raw.questions)) {
    issues.push({ path: "questions", message: "questions must be an array." });
    return { valid: false, issues };
  }

  const seenIds = new Set<string>();
  const observedDomains = new Set<string>();
  let rwMcqCount = 0;
  let mathMcqCount = 0;
  let mathGridInCount = 0;

  raw.questions.forEach((q, idx) => {
    const qPath = `questions[${idx}]`;
    if (!isRecord(q)) {
      issues.push({ path: qPath, message: "Question must be an object." });
      return;
    }

    if (!isNonEmptyString(q.id)) {
      issues.push({ path: `${qPath}.id`, message: "Question id is required." });
    } else if (seenIds.has(q.id)) {
      issues.push({
        path: `${qPath}.id`,
        message: `Duplicate question id "${q.id}".`,
      });
    } else {
      seenIds.add(q.id);
    }

    const section = q.section;
    if (section !== "rw" && section !== "math") {
      issues.push({
        path: `${qPath}.section`,
        message: 'section must be "rw" or "math".',
      });
    } else {
      if (bankId === "rw" && section !== "rw") {
        issues.push({
          path: `${qPath}.section`,
          message: 'All questions in "rw" bank must have section "rw".',
        });
      }
      if (bankId === "math" && section !== "math") {
        issues.push({
          path: `${qPath}.section`,
          message: 'All questions in "math" bank must have section "math".',
        });
      }
    }

    if (!isNonEmptyString(q.domain)) {
      issues.push({
        path: `${qPath}.domain`,
        message: "domain must be a non-empty string.",
      });
    } else if (section === "rw") {
      if (!RW_DOMAINS.has(q.domain as RWDomain)) {
        issues.push({
          path: `${qPath}.domain`,
          message: `Invalid R&W domain "${q.domain}".`,
        });
      } else {
        observedDomains.add(q.domain);
      }
    } else if (section === "math") {
      if (!MATH_DOMAINS.has(q.domain as MathDomain)) {
        issues.push({
          path: `${qPath}.domain`,
          message: `Invalid Math domain "${q.domain}".`,
        });
      } else {
        observedDomains.add(q.domain);
      }
    }

    if (typeof q.difficulty !== "string" || !DIFFICULTIES.has(q.difficulty)) {
      issues.push({
        path: `${qPath}.difficulty`,
        message: 'difficulty must be "easy", "medium", or "hard".',
      });
    }

    if (!isNonEmptyString(q.prompt)) {
      issues.push({
        path: `${qPath}.prompt`,
        message: "prompt must be a non-empty string.",
      });
    }

    if (!isNonEmptyString(q.explanation)) {
      issues.push({
        path: `${qPath}.explanation`,
        message: "explanation must be a non-empty string.",
      });
    }

    if (section === "rw" && !isNonEmptyString(q.passage)) {
      issues.push({
        path: `${qPath}.passage`,
        message: "Reading & Writing questions require a non-empty passage.",
      });
    }

    // Validate type-specific fields
    if (q.type === "mcq") {
      if (section === "rw") rwMcqCount += 1;
      if (section === "math") mathMcqCount += 1;

      if (!Array.isArray(q.choices) || q.choices.length !== 4) {
        issues.push({
          path: `${qPath}.choices`,
          message: "MCQ must have exactly 4 choices.",
        });
      } else {
        q.choices.forEach((choice, cIdx) => {
          const cPath = `${qPath}.choices[${cIdx}]`;
          if (!isRecord(choice)) {
            issues.push({ path: cPath, message: "Choice must be an object." });
            return;
          }
          if (choice.id !== CHOICE_IDS[cIdx]) {
            issues.push({
              path: `${cPath}.id`,
              message: `Choice at index ${cIdx} must have id "${CHOICE_IDS[cIdx]}".`,
            });
          }
          if (!isNonEmptyString(choice.text)) {
            issues.push({
              path: `${cPath}.text`,
              message: "Choice text must be a non-empty string.",
            });
          }
        });
      }

      if (
        typeof q.correctAnswer !== "string" ||
        !(CHOICE_IDS as readonly string[]).includes(q.correctAnswer)
      ) {
        issues.push({
          path: `${qPath}.correctAnswer`,
          message: 'correctAnswer must be one of "A", "B", "C", or "D".',
        });
      }
    } else if (q.type === "grid-in") {
      if (section !== "math") {
        issues.push({
          path: `${qPath}.section`,
          message: 'Grid-in questions must have section "math".',
        });
      } else {
        mathGridInCount += 1;
      }

      if (!isRecord(q.acceptedAnswers)) {
        issues.push({
          path: `${qPath}.acceptedAnswers`,
          message: "grid-in question requires acceptedAnswers object.",
        });
      } else {
        const spec = q.acceptedAnswers;
        if (!isNonEmptyString(spec.displayAnswer)) {
          issues.push({
            path: `${qPath}.acceptedAnswers.displayAnswer`,
            message: "acceptedAnswers.displayAnswer must be a non-empty string.",
          });
        }

        const hasExactRational = spec.exactRational !== undefined;
        if (hasExactRational) {
          if (
            typeof spec.exactRational !== "string" ||
            !isValidRationalString(spec.exactRational)
          ) {
            issues.push({
              path: `${qPath}.acceptedAnswers.exactRational`,
              message: `Invalid exactRational "${String(spec.exactRational)}".`,
            });
          }
        }

        if (!Array.isArray(spec.acceptedDecimals)) {
          issues.push({
            path: `${qPath}.acceptedAnswers.acceptedDecimals`,
            message: "acceptedAnswers.acceptedDecimals must be an array.",
          });
        } else {
          spec.acceptedDecimals.forEach((dec, dIdx) => {
            if (!isValidGridInDecimalEntry(dec)) {
              issues.push({
                path: `${qPath}.acceptedAnswers.acceptedDecimals[${dIdx}]`,
                message: `Invalid acceptedDecimals entry "${String(dec)}". Must use [0-9.-] and respect 5-char positive / 6-char negative limits.`,
              });
            }
          });
        }

        if (
          !hasExactRational &&
          (!Array.isArray(spec.acceptedDecimals) ||
            spec.acceptedDecimals.length === 0)
        ) {
          issues.push({
            path: `${qPath}.acceptedAnswers`,
            message:
              "grid-in acceptedAnswers requires a valid exactRational or non-empty acceptedDecimals.",
          });
        }

        if (spec.alternativeRationals !== undefined) {
          if (!Array.isArray(spec.alternativeRationals)) {
            issues.push({
              path: `${qPath}.acceptedAnswers.alternativeRationals`,
              message: "alternativeRationals must be an array when provided.",
            });
          } else {
            spec.alternativeRationals.forEach((alt, aIdx) => {
              if (typeof alt !== "string" || !isValidRationalString(alt)) {
                issues.push({
                  path: `${qPath}.acceptedAnswers.alternativeRationals[${aIdx}]`,
                  message: `Invalid alternativeRational "${String(alt)}".`,
                });
              }
            });
          }
        }
      }
    } else {
      issues.push({
        path: `${qPath}.type`,
        message: 'Question type must be "mcq" or "grid-in".',
      });
    }

    // Validate assets
    if (q.assets !== undefined) {
      if (!Array.isArray(q.assets)) {
        issues.push({
          path: `${qPath}.assets`,
          message: "assets must be an array when provided.",
        });
      } else {
        q.assets.forEach((asset, aIdx) => {
          const aPath = `${qPath}.assets[${aIdx}]`;
          if (!isRecord(asset)) {
            issues.push({ path: aPath, message: "Asset must be an object." });
            return;
          }
          if (!isNonEmptyString(asset.id)) {
            issues.push({
              path: `${aPath}.id`,
              message: "Asset id must be non-empty.",
            });
          }
          if (!isNonEmptyString(asset.title)) {
            issues.push({
              path: `${aPath}.title`,
              message: "Asset title must be non-empty.",
            });
          }
          if (!isNonEmptyString(asset.altText)) {
            issues.push({
              path: `${aPath}.altText`,
              message: "Asset altText must be non-empty for accessibility.",
            });
          }
          if (typeof asset.zoomable !== "boolean") {
            issues.push({
              path: `${aPath}.zoomable`,
              message: "Asset zoomable must be a boolean.",
            });
          }

          if (asset.kind === "svg") {
            if (
              !isNonEmptyString(asset.svgMarkup) ||
              !asset.svgMarkup.includes("<svg")
            ) {
              issues.push({
                path: `${aPath}.svgMarkup`,
                message: 'SVG asset must include valid "<svg" markup.',
              });
            }
          } else if (asset.kind === "table") {
            if (!isRecord(asset.tableData)) {
              issues.push({
                path: `${aPath}.tableData`,
                message: "Table asset must include tableData.",
              });
            } else {
              const td = asset.tableData;
              if (!isNonEmptyString(td.caption)) {
                issues.push({
                  path: `${aPath}.tableData.caption`,
                  message: "Table caption must be non-empty.",
                });
              }
              if (!Array.isArray(td.headers) || td.headers.length === 0) {
                issues.push({
                  path: `${aPath}.tableData.headers`,
                  message: "Table headers must be a non-empty array.",
                });
              }
              if (!Array.isArray(td.rows) || td.rows.length === 0) {
                issues.push({
                  path: `${aPath}.tableData.rows`,
                  message: "Table rows must be a non-empty array.",
                });
              } else if (Array.isArray(td.headers)) {
                const colCount = td.headers.length;
                td.rows.forEach((row, rIdx) => {
                  if (!Array.isArray(row) || row.length !== colCount) {
                    issues.push({
                      path: `${aPath}.tableData.rows[${rIdx}]`,
                      message: `Table row ${rIdx} must have exactly ${colCount} cells matching headers.`,
                    });
                  }
                });
              }
            }
          } else {
            issues.push({
              path: `${aPath}.kind`,
              message: 'Asset kind must be "svg" or "table".',
            });
          }
        });
      }
    }
  });

  // Rule 2: Question counts & domain coverage
  const count = raw.questions.length;
  if (bankId === "intro") {
    if (count !== 4) {
      issues.push({
        path: "questions",
        message: `Intro Mini-Run requires exactly 4 questions (found ${count}).`,
      });
    }
    if (rwMcqCount !== 2 || mathMcqCount !== 1 || mathGridInCount !== 1) {
      issues.push({
        path: "questions",
        message: `Intro Mini-Run requires 2 R&W MCQ, 1 Math MCQ, and 1 Math grid-in (found ${rwMcqCount} R&W MCQ, ${mathMcqCount} Math MCQ, ${mathGridInCount} Math grid-in).`,
      });
    }
  } else if (bankId === "rw") {
    if (strictCount) {
      if (count !== 27) {
        issues.push({
          path: "questions",
          message: `Release Reading & Writing bank requires 27 questions (found ${count}).`,
        });
      }
    } else if (count < 4) {
      issues.push({
        path: "questions",
        message: `Sample Reading & Writing bank requires at least 4 questions (found ${count}).`,
      });
    }

    for (const domain of RW_DOMAINS) {
      if (!observedDomains.has(domain)) {
        issues.push({
          path: "questions",
          message: `Reading & Writing bank must include domain "${domain}".`,
        });
      }
    }
  } else if (bankId === "math") {
    if (strictCount) {
      if (count !== 22) {
        issues.push({
          path: "questions",
          message: `Release Math bank requires 22 questions (found ${count}).`,
        });
      }
    } else if (count < 4) {
      issues.push({
        path: "questions",
        message: `Sample Math bank requires at least 4 questions (found ${count}).`,
      });
    }

    for (const domain of MATH_DOMAINS) {
      if (!observedDomains.has(domain)) {
        issues.push({
          path: "questions",
          message: `Math bank must include domain "${domain}".`,
        });
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
