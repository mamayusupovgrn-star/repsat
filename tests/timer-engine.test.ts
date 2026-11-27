import { describe, expect, it } from "vitest";
import {
  canHideTimer,
  computeRemainingSeconds,
  createDeadlineEpochMs,
  FIVE_MINUTE_WARNING_SECONDS,
  formatSecondsMMSS,
  isInFinalFiveMinutes,
  isTimerExpired,
  MATH_DURATION_SECONDS,
  RW_DURATION_SECONDS,
} from "../src/engine/timer-engine";

describe("timer-engine", () => {
  it("exports expected standard SAT module duration constants", () => {
    expect(RW_DURATION_SECONDS).toBe(1920);
    expect(MATH_DURATION_SECONDS).toBe(2100);
    expect(FIVE_MINUTE_WARNING_SECONDS).toBe(300);
  });

  it("formats durations cleanly as zero-padded MM:SS and clamps negative inputs", () => {
    expect(formatSecondsMMSS(2100)).toBe("35:00");
    expect(formatSecondsMMSS(1920)).toBe("32:00");
    expect(formatSecondsMMSS(300)).toBe("05:00");
    expect(formatSecondsMMSS(59)).toBe("00:59");
    expect(formatSecondsMMSS(0)).toBe("00:00");
    expect(formatSecondsMMSS(-1)).toBe("00:00");
    expect(formatSecondsMMSS(-999)).toBe("00:00");
    expect(formatSecondsMMSS(Number.NaN)).toBe("00:00");
  });

  it("computes remaining seconds strictly from deadlineEpochMs across simulated tab-sleep gaps", () => {
    const startMs = 1_700_000_000_000;
    const deadlineMs = createDeadlineEpochMs(startMs, RW_DURATION_SECONDS);

    expect(computeRemainingSeconds(deadlineMs, startMs)).toBe(1920);

    // Simulated 10-minute tab sleep without intermediate ticks
    const after10MinMs = startMs + 600_000;
    expect(computeRemainingSeconds(deadlineMs, after10MinMs)).toBe(1320);

    // Partial second remaining rounds up via Math.ceil until exact deadline
    expect(computeRemainingSeconds(deadlineMs, deadlineMs - 1)).toBe(1);
    expect(computeRemainingSeconds(deadlineMs, deadlineMs)).toBe(0);
    expect(computeRemainingSeconds(deadlineMs, deadlineMs + 60_000)).toBe(0);
  });

  it("enforces timer hide permission strictly above 300 seconds", () => {
    expect(canHideTimer(301)).toBe(true);
    expect(canHideTimer(300)).toBe(false);
    expect(canHideTimer(299)).toBe(false);
    expect(canHideTimer(0)).toBe(false);
    expect(canHideTimer(-5)).toBe(false);
  });

  it("identifies the final five minutes window accurately", () => {
    expect(isInFinalFiveMinutes(301)).toBe(false);
    expect(isInFinalFiveMinutes(300)).toBe(true);
    expect(isInFinalFiveMinutes(1)).toBe(true);
    expect(isInFinalFiveMinutes(0)).toBe(false);
  });

  it("reports timer expiration accurately at 1ms remaining vs at/past deadline", () => {
    const startMs = 1_700_000_000_000;
    const deadlineMs = createDeadlineEpochMs(startMs, 60);

    expect(isTimerExpired(deadlineMs, deadlineMs - 1)).toBe(false);
    expect(isTimerExpired(deadlineMs, deadlineMs)).toBe(true);
    expect(isTimerExpired(deadlineMs, deadlineMs + 5000)).toBe(true);
  });
});
