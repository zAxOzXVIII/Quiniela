import { describe, expect, it } from "vitest";
import {
  calculateChampionScore,
  calculateMatchScore,
  isPredictionLocked,
  POINTS,
} from "./scoring";

describe("calculateMatchScore", () => {
  it("otorga 7 pts por marcador exacto", () => {
    expect(
      calculateMatchScore({
        predictedHome: 2,
        predictedAway: 1,
        actualHome: 2,
        actualAway: 1,
      }),
    ).toEqual({ points: POINTS.EXACT, type: "exact" });
  });

  it("otorga 4 pts si acierta resultado y goles de un equipo (3-0 vs 5-0)", () => {
    expect(
      calculateMatchScore({
        predictedHome: 3,
        predictedAway: 0,
        actualHome: 5,
        actualAway: 0,
      }),
    ).toEqual({ points: POINTS.GOALS, type: "goals" });
  });

  it("otorga 4 pts si acierta goles del local aunque falle visitante", () => {
    expect(
      calculateMatchScore({
        predictedHome: 2,
        predictedAway: 1,
        actualHome: 2,
        actualAway: 0,
      }),
    ).toEqual({ points: POINTS.GOALS, type: "goals" });
  });

  it("otorga 2 pts si solo acierta ganador", () => {
    expect(
      calculateMatchScore({
        predictedHome: 1,
        predictedAway: 0,
        actualHome: 3,
        actualAway: 2,
      }),
    ).toEqual({ points: POINTS.RESULT, type: "result" });
  });

  it("otorga 2 pts si acierta empate sin goles exactos", () => {
    expect(
      calculateMatchScore({
        predictedHome: 0,
        predictedAway: 0,
        actualHome: 1,
        actualAway: 1,
      }),
    ).toEqual({ points: POINTS.RESULT, type: "result" });
  });

  it("otorga 0 pts si falla el resultado", () => {
    expect(
      calculateMatchScore({
        predictedHome: 2,
        predictedAway: 0,
        actualHome: 0,
        actualAway: 1,
      }),
    ).toEqual({ points: 0, type: "none" });
  });

  it("en eliminatorias con empate requiere penales para 7 pts", () => {
    expect(
      calculateMatchScore({
        predictedHome: 1,
        predictedAway: 1,
        actualHome: 1,
        actualAway: 1,
        phase: "QUARTER",
        predictedPenaltyWinnerTeamId: "home-id",
        actualPenaltyWinnerTeamId: "home-id",
      }),
    ).toEqual({ points: POINTS.EXACT, type: "exact" });
  });

  it("en eliminatorias da 2 pts si acierta empate al 90 pero falla penales", () => {
    expect(
      calculateMatchScore({
        predictedHome: 1,
        predictedAway: 1,
        actualHome: 1,
        actualAway: 1,
        phase: "SEMI",
        predictedPenaltyWinnerTeamId: "home-id",
        actualPenaltyWinnerTeamId: "away-id",
      }),
    ).toEqual({ points: POINTS.RESULT, type: "result" });
  });
});

describe("calculateChampionScore", () => {
  it("otorga 10 pts si el equipo elegido es campeón", () => {
    expect(
      calculateChampionScore("arg", "arg", ["arg", "bra"]),
    ).toEqual({ points: POINTS.CHAMPION, type: "champion" });
  });

  it("otorga 5 pts si llega a semis pero no gana", () => {
    expect(
      calculateChampionScore("bra", "arg", ["arg", "bra"]),
    ).toEqual({ points: POINTS.SEMIFINALIST, type: "semifinalist" });
  });

  it("otorga 0 pts si no llega a semis", () => {
    expect(
      calculateChampionScore("mex", "arg", ["arg", "bra"]),
    ).toEqual({ points: 0, type: "none" });
  });
});

describe("isPredictionLocked", () => {
  it("bloquea 30 minutos antes del partido", () => {
    const kickoff = new Date("2026-06-15T18:00:00Z");
    const now = new Date("2026-06-15T17:35:00Z");

    expect(isPredictionLocked(kickoff, 30, now)).toBe(true);
    expect(isPredictionLocked(kickoff, 30, new Date("2026-06-15T17:25:00Z"))).toBe(
      false,
    );
  });
});
