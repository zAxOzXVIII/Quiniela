import type { ScoreType } from "@prisma/client";
import type { ChampionScoreType, MatchScoreType } from "@/lib/scoring";

export const MATCH_SCORE_TYPES: ScoreType[] = ["EXACT", "GOALS", "RESULT"];

export const SCORE_TYPE_LABELS: Record<ScoreType, string> = {
  EXACT: "Marcador exacto",
  GOALS: "Goles + resultado",
  RESULT: "Ganador / empate",
  CHAMPION: "Campeón",
  SEMIFINALIST: "Semifinalista",
};

export function matchScoreTypeToPrisma(type: MatchScoreType): ScoreType | null {
  switch (type) {
    case "exact":
      return "EXACT";
    case "goals":
      return "GOALS";
    case "result":
      return "RESULT";
    default:
      return null;
  }
}

export function championScoreTypeToPrisma(
  type: ChampionScoreType,
): ScoreType | null {
  switch (type) {
    case "champion":
      return "CHAMPION";
    case "semifinalist":
      return "SEMIFINALIST";
    default:
      return null;
  }
}
