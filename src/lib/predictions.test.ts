import { describe, expect, it } from "vitest";
import { parsePredictionGoals } from "./predictions";
import { isMatchOpenForPrediction } from "./scoring";

describe("parsePredictionGoals", () => {
  it("accepts valid integer goals", () => {
    expect(parsePredictionGoals({ homeGoals: 2, awayGoals: 1 })).toEqual({
      ok: true,
      homeGoals: 2,
      awayGoals: 1,
    });
  });

  it("rejects non-integers", () => {
    expect(parsePredictionGoals({ homeGoals: 1.5, awayGoals: 0 })).toEqual({
      ok: false,
      error: "Los goles deben ser números enteros.",
    });
  });

  it("rejects out of range goals", () => {
    expect(parsePredictionGoals({ homeGoals: 21, awayGoals: 0 })).toEqual({
      ok: false,
      error: "Los goles deben estar entre 0 y 20.",
    });
  });
});

describe("isMatchOpenForPrediction", () => {
  const kickoff = new Date("2026-06-15T18:00:00.000Z");

  it("is open before lock window", () => {
    const now = new Date("2026-06-15T17:00:00.000Z");
    expect(
      isMatchOpenForPrediction(
        { kickoffAt: kickoff, status: "SCHEDULED" },
        30,
        now,
      ),
    ).toBe(true);
  });

  it("is closed inside lock window", () => {
    const now = new Date("2026-06-15T17:45:00.000Z");
    expect(
      isMatchOpenForPrediction(
        { kickoffAt: kickoff, status: "SCHEDULED" },
        30,
        now,
      ),
    ).toBe(false);
  });

  it("is closed when match is live or finished", () => {
    const now = new Date("2026-06-15T12:00:00.000Z");
    expect(
      isMatchOpenForPrediction({ kickoffAt: kickoff, status: "LIVE" }, 30, now),
    ).toBe(false);
    expect(
      isMatchOpenForPrediction(
        { kickoffAt: kickoff, status: "FINISHED" },
        30,
        now,
      ),
    ).toBe(false);
  });
});
