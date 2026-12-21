const DAY_MS = 86_400_000;

export interface RepPlan {
  days: number;
  hours: number;
  minutes: number;
  /** Questions done by test day at this daily pace */
  total: number;
  sets: number;
  coversPool: boolean;
  /** Share of the topic pool covered, in whole percent */
  coverage: number;
  /** The day the whole pool would be done at this pace */
  finishOn: Date;
}

/** Test day starts at 8am local time, when doors open */
export function planReps(testDate: string, perDay: number, now: Date, poolSize: number): RepPlan {
  const msLeft = Math.max(0, new Date(`${testDate}T08:00`).getTime() - now.getTime());
  const days = Math.floor(msLeft / DAY_MS);
  const total = days * perDay;
  return {
    days,
    hours: Math.floor(msLeft / 3_600_000) % 24,
    minutes: Math.floor(msLeft / 60_000) % 60,
    total,
    sets: Math.ceil(total / 10),
    coversPool: total >= poolSize,
    coverage: Math.round((total / poolSize) * 100),
    finishOn: new Date(now.getTime() + Math.ceil(poolSize / perDay) * DAY_MS),
  };
}
