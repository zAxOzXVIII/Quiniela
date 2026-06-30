import type { TournamentPhase } from "@prisma/client";

const KNOCKOUT_PHASES = new Set<TournamentPhase>([
  "ROUND_OF_32",
  "ROUND_OF_16",
  "QUARTER",
  "SEMI",
  "THIRD_PLACE",
  "FINAL",
]);

export function isKnockoutPhase(phase?: TournamentPhase | null): boolean {
  return phase ? KNOCKOUT_PHASES.has(phase) : false;
}

export function isDrawScore(homeGoals: number, awayGoals: number): boolean {
  return homeGoals === awayGoals;
}

export function requiresPenaltyWinner(
  phase: TournamentPhase,
  homeGoals: number,
  awayGoals: number,
): boolean {
  return isKnockoutPhase(phase) && isDrawScore(homeGoals, awayGoals);
}
