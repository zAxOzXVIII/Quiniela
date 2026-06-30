import type { MatchStatus, TournamentPhase } from "@prisma/client";

export const PHASE_LABELS: Record<TournamentPhase, string> = {
  GROUP: "Fase de grupos",
  ROUND_OF_32: "Dieciseisavos",
  ROUND_OF_16: "Octavos",
  QUARTER: "Cuartos",
  SEMI: "Semifinal",
  THIRD_PLACE: "Tercer puesto",
  FINAL: "Final",
};

export const STATUS_LABELS: Record<MatchStatus, string> = {
  SCHEDULED: "Programado",
  LIVE: "En juego",
  FINISHED: "Finalizado",
  POSTPONED: "Pospuesto",
};
