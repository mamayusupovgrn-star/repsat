import type { DifficultyLevel } from "../../data/schemas/question-schema";

const LIT: Record<DifficultyLevel, number> = { easy: 1, medium: 2, hard: 3 };

/** The logo's three rising bars as a difficulty scale: one lit is easy, three is hard */
export function DifficultyBars({ level }: { level: DifficultyLevel }) {
  return (
    <span className="pr-bars" aria-hidden="true">
      {[1, 2, 3].map((bar) => (
        <i key={bar} data-on={bar <= LIT[level]} />
      ))}
    </span>
  );
}

export type LevelCounts = Record<DifficultyLevel, number>;

export function countLevels(questions: { difficulty: DifficultyLevel }[]): LevelCounts {
  const counts: LevelCounts = { easy: 0, medium: 0, hard: 0 };
  for (const question of questions) counts[question.difficulty] += 1;
  return counts;
}

/** A stacked strip of easy, medium and hard, with the counts written out under it */
export function DifficultyMix({ counts }: { counts: LevelCounts }) {
  return (
    <span className="pr-mix">
      <span className="pr-mix-strip" aria-hidden="true">
        {(["easy", "medium", "hard"] as const).map((level) => (
          <i key={level} data-level={level} style={{ flexGrow: counts[level] }} />
        ))}
      </span>
      <span className="pr-mix-text">
        {counts.easy} easy · {counts.medium} medium · {counts.hard} hard
      </span>
    </span>
  );
}
