import type { Match, Prediction, ScoreEvent, Team } from "@prisma/client";
import { getAppConfig } from "@/lib/config";
import { isKnockoutPhase, requiresPenaltyWinner } from "@/lib/knockout";
import { prisma } from "@/lib/prisma";
import { parsePredictionGoals, PredictionError } from "@/lib/predictions";
import { SCORE_TYPE_LABELS } from "@/lib/score-types";
import { ensureScoresUpToDate } from "@/lib/scores";
import { getMatchLockAt, isMatchOpenForPrediction } from "@/lib/scoring";
import type { MatchSummary, PredictionSummary } from "@/types/match";

type PredictionWithTeam = Prediction & {
  penaltyWinnerTeam?: Team | null;
};

type MatchWithTeams = Match & {
  homeTeam: Team;
  awayTeam: Team;
};

type MatchWithTeamsAndPrediction = MatchWithTeams & {
  predictions: PredictionWithTeam[];
  scoreEvents: ScoreEvent[];
};

function serializePrediction(prediction: PredictionWithTeam): PredictionSummary {
  return {
    id: prediction.id,
    homeGoals: prediction.homeGoals,
    awayGoals: prediction.awayGoals,
    penaltyWinnerTeamId: prediction.penaltyWinnerTeamId,
    penaltyWinnerTeamName: prediction.penaltyWinnerTeam?.name ?? null,
    lockedAt: prediction.lockedAt?.toISOString() ?? null,
  };
}

export function serializeMatch(
  match: MatchWithTeams,
  prediction: PredictionWithTeam | null,
  lockMinutesBeforeKickoff: number,
  scoreEvent: ScoreEvent | null = null,
  now: Date = new Date(),
): MatchSummary {
  const lockAt = getMatchLockAt(match.kickoffAt, lockMinutesBeforeKickoff);
  const isOpen = isMatchOpenForPrediction(
    { kickoffAt: match.kickoffAt, status: match.status },
    lockMinutesBeforeKickoff,
    now,
  );

  return {
    id: match.id,
    kickoffAt: match.kickoffAt.toISOString(),
    lockAt: lockAt.toISOString(),
    phase: match.phase,
    status: match.status,
    isKnockout: isKnockoutPhase(match.phase),
    homeTeam: {
      id: match.homeTeam.id,
      name: match.homeTeam.name,
      code: match.homeTeam.code,
      logoUrl: match.homeTeam.logoUrl,
    },
    awayTeam: {
      id: match.awayTeam.id,
      name: match.awayTeam.name,
      code: match.awayTeam.code,
      logoUrl: match.awayTeam.logoUrl,
    },
    homeGoals: match.homeGoals,
    awayGoals: match.awayGoals,
    isOpen,
    prediction: prediction ? serializePrediction(prediction) : null,
    earnedPoints: scoreEvent?.points ?? null,
    scoreTypeLabel: scoreEvent ? SCORE_TYPE_LABELS[scoreEvent.type] : null,
  };
}

function mapMatchRows(
  rows: MatchWithTeamsAndPrediction[],
  lockMinutesBeforeKickoff: number,
): MatchSummary[] {
  return rows.map((match) =>
    serializeMatch(
      match,
      match.predictions[0] ?? null,
      lockMinutesBeforeKickoff,
      match.scoreEvents[0] ?? null,
    ),
  );
}

const predictionInclude = {
  penaltyWinnerTeam: true,
} as const;

export async function getMatchesForUser(userId: string): Promise<{
  matches: MatchSummary[];
  lockMinutesBeforeKickoff: number;
}> {
  const config = await getAppConfig();
  await ensureScoresUpToDate();

  const matches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
      predictions: {
        where: { userId },
        take: 1,
        include: predictionInclude,
      },
      scoreEvents: {
        where: { userId },
        take: 1,
      },
    },
    orderBy: { kickoffAt: "asc" },
  });

  return {
    matches: mapMatchRows(matches, config.lockMinutesBeforeKickoff),
    lockMinutesBeforeKickoff: config.lockMinutesBeforeKickoff,
  };
}

export async function getMatchForUser(
  userId: string,
  matchId: string,
): Promise<MatchSummary | null> {
  const config = await getAppConfig();
  await ensureScoresUpToDate();

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      homeTeam: true,
      awayTeam: true,
      predictions: {
        where: { userId },
        take: 1,
        include: predictionInclude,
      },
      scoreEvents: {
        where: { userId },
        take: 1,
      },
    },
  });

  if (!match) {
    return null;
  }

  return serializeMatch(
    match,
    match.predictions[0] ?? null,
    config.lockMinutesBeforeKickoff,
    match.scoreEvents[0] ?? null,
  );
}

export async function saveUserPrediction(
  userId: string,
  matchId: string,
  input: {
    homeGoals?: unknown;
    awayGoals?: unknown;
    penaltyWinnerTeamId?: unknown;
  },
): Promise<PredictionSummary> {
  const parsed = parsePredictionGoals(input);

  if (!parsed.ok) {
    throw new PredictionError(parsed.error);
  }

  const { homeGoals, awayGoals } = parsed;
  const config = await getAppConfig();

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { homeTeam: true, awayTeam: true },
  });

  if (!match) {
    throw new PredictionError("Partido no encontrado.", 404);
  }

  if (
    !isMatchOpenForPrediction(
      { kickoffAt: match.kickoffAt, status: match.status },
      config.lockMinutesBeforeKickoff,
    )
  ) {
    throw new PredictionError(
      "El pronóstico está cerrado para este partido.",
      403,
    );
  }

  const needsPenaltyWinner = requiresPenaltyWinner(
    match.phase,
    homeGoals,
    awayGoals,
  );
  const penaltyWinnerTeamId = String(input.penaltyWinnerTeamId ?? "").trim();

  if (needsPenaltyWinner) {
    const validIds = [match.homeTeamId, match.awayTeamId];

    if (!penaltyWinnerTeamId || !validIds.includes(penaltyWinnerTeamId)) {
      throw new PredictionError(
        "En fase eliminatoria con empate debes elegir quién gana en penales.",
      );
    }
  }

  const prediction = await prisma.prediction.upsert({
    where: {
      userId_matchId: { userId, matchId },
    },
    create: {
      userId,
      matchId,
      homeGoals,
      awayGoals,
      penaltyWinnerTeamId: needsPenaltyWinner ? penaltyWinnerTeamId : null,
    },
    update: {
      homeGoals,
      awayGoals,
      penaltyWinnerTeamId: needsPenaltyWinner ? penaltyWinnerTeamId : null,
    },
    include: predictionInclude,
  });

  return serializePrediction(prediction);
}
