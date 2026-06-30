import type { TournamentPhase } from "@prisma/client";
import { isKnockoutPhase, isDrawScore } from "@/lib/knockout";

export type ScoreInput = {
  predictedHome: number;
  predictedAway: number;
  actualHome: number;
  actualAway: number;
  phase?: TournamentPhase;
  predictedPenaltyWinnerTeamId?: string | null;
  actualPenaltyWinnerTeamId?: string | null;
};

export type MatchScoreType = "exact" | "goals" | "result" | "none";

export type MatchScoreResult = {
  points: number;
  type: MatchScoreType;
};

export type ChampionScoreType = "champion" | "semifinalist" | "none";

export const POINTS = {
  EXACT: 7,
  GOALS: 4,
  RESULT: 2,
  CHAMPION: 10,
  SEMIFINALIST: 5,
} as const;

export const DEFAULT_LOCK_MINUTES = 30;

type Outcome = "home" | "away" | "draw";

export function getMatchOutcome(home: number, away: number): Outcome {
  if (home > away) return "home";
  if (home < away) return "away";
  return "draw";
}

function isKnockoutDrawAtFullTime(
  home: number,
  away: number,
  phase?: TournamentPhase,
): boolean {
  return isKnockoutPhase(phase) && isDrawScore(home, away);
}

function isPenaltyWinnerCorrect(input: ScoreInput): boolean {
  const { predictedPenaltyWinnerTeamId, actualPenaltyWinnerTeamId } = input;

  return (
    Boolean(predictedPenaltyWinnerTeamId) &&
    Boolean(actualPenaltyWinnerTeamId) &&
    predictedPenaltyWinnerTeamId === actualPenaltyWinnerTeamId
  );
}

/**
 * Calcula puntos por partido. Solo aplica la categoría más alta.
 * - 7 pts: marcador exacto (en eliminatorias con empate, incluye ganador en penales)
 * - 4 pts: ganador/empate correcto + goles de al menos un equipo acertados
 * - 2 pts: solo ganador o empate correcto
 */
export function calculateMatchScore(input: ScoreInput): MatchScoreResult {
  const {
    predictedHome,
    predictedAway,
    actualHome,
    actualAway,
    phase,
    predictedPenaltyWinnerTeamId,
    actualPenaltyWinnerTeamId,
  } = input;

  const fullTimeExact =
    predictedHome === actualHome && predictedAway === actualAway;

  const predictedKnockoutDraw = isKnockoutDrawAtFullTime(
    predictedHome,
    predictedAway,
    phase,
  );
  const actualKnockoutDraw = isKnockoutDrawAtFullTime(
    actualHome,
    actualAway,
    phase,
  );

  if (fullTimeExact) {
    if (predictedKnockoutDraw && actualKnockoutDraw && actualPenaltyWinnerTeamId) {
      if (isPenaltyWinnerCorrect(input)) {
        return { points: POINTS.EXACT, type: "exact" };
      }

      return { points: POINTS.RESULT, type: "result" };
    }

    if (!predictedKnockoutDraw) {
      return { points: POINTS.EXACT, type: "exact" };
    }
  }

  const outcomeCorrect =
    getMatchOutcome(predictedHome, predictedAway) ===
    getMatchOutcome(actualHome, actualAway);

  const oneTeamGoalsCorrect =
    predictedHome === actualHome || predictedAway === actualAway;

  if (outcomeCorrect && oneTeamGoalsCorrect) {
    return { points: POINTS.GOALS, type: "goals" };
  }

  if (outcomeCorrect) {
    return { points: POINTS.RESULT, type: "result" };
  }

  if (
    predictedKnockoutDraw &&
    actualKnockoutDraw &&
    actualPenaltyWinnerTeamId &&
    isPenaltyWinnerCorrect({
      ...input,
      predictedPenaltyWinnerTeamId,
      actualPenaltyWinnerTeamId,
    })
  ) {
    return { points: POINTS.RESULT, type: "result" };
  }

  return { points: 0, type: "none" };
}

export function calculateChampionScore(
  pickedTeamId: string,
  championTeamId: string | null,
  semifinalistTeamIds: string[],
): { points: number; type: ChampionScoreType } {
  if (!championTeamId) {
    return { points: 0, type: "none" };
  }

  if (pickedTeamId === championTeamId) {
    return { points: POINTS.CHAMPION, type: "champion" };
  }

  if (semifinalistTeamIds.includes(pickedTeamId)) {
    return { points: POINTS.SEMIFINALIST, type: "semifinalist" };
  }

  return { points: 0, type: "none" };
}

export function isPredictionLocked(
  kickoffAt: Date,
  lockMinutesBefore: number = DEFAULT_LOCK_MINUTES,
  now: Date = new Date(),
): boolean {
  const lockAt = new Date(kickoffAt.getTime() - lockMinutesBefore * 60 * 1000);
  return now >= lockAt;
}

export function getMatchLockAt(
  kickoffAt: Date,
  lockMinutesBefore: number = DEFAULT_LOCK_MINUTES,
): Date {
  return new Date(kickoffAt.getTime() - lockMinutesBefore * 60 * 1000);
}

export function isMatchOpenForPrediction(
  match: { kickoffAt: Date; status: string },
  lockMinutesBefore: number = DEFAULT_LOCK_MINUTES,
  now: Date = new Date(),
): boolean {
  if (match.status === "FINISHED" || match.status === "LIVE") {
    return false;
  }

  return !isPredictionLocked(match.kickoffAt, lockMinutesBefore, now);
}

export function canEditChampionPick(
  tournamentStarted: boolean,
): boolean {
  return !tournamentStarted;
}
