export const MAX_GOALS = 20;

export type ParsedGoals =
  | { ok: true; homeGoals: number; awayGoals: number }
  | { ok: false; error: string };

export function parsePredictionGoals(input: {
  homeGoals?: unknown;
  awayGoals?: unknown;
}): ParsedGoals {
  const homeGoals = Number(input.homeGoals);
  const awayGoals = Number(input.awayGoals);

  if (!Number.isInteger(homeGoals) || !Number.isInteger(awayGoals)) {
    return { ok: false, error: "Los goles deben ser números enteros." };
  }

  if (
    homeGoals < 0 ||
    awayGoals < 0 ||
    homeGoals > MAX_GOALS ||
    awayGoals > MAX_GOALS
  ) {
    return {
      ok: false,
      error: `Los goles deben estar entre 0 y ${MAX_GOALS}.`,
    };
  }

  return { ok: true, homeGoals, awayGoals };
}

export class PredictionError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 403 | 404 = 400,
  ) {
    super(message);
    this.name = "PredictionError";
  }
}
