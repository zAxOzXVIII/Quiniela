import type { MatchStatus, TournamentPhase } from "@prisma/client";

export type TeamSummary = {
  id: string;
  name: string;
  code: string | null;
  logoUrl: string | null;
};

export type PredictionSummary = {
  id: string;
  homeGoals: number;
  awayGoals: number;
  penaltyWinnerTeamId: string | null;
  penaltyWinnerTeamName: string | null;
  lockedAt: string | null;
};

export type MatchSummary = {
  id: string;
  kickoffAt: string;
  lockAt: string;
  phase: TournamentPhase;
  status: MatchStatus;
  isKnockout: boolean;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  homeGoals: number | null;
  awayGoals: number | null;
  isOpen: boolean;
  prediction: PredictionSummary | null;
  earnedPoints: number | null;
  scoreTypeLabel: string | null;
};
