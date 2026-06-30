import type { Match, ScoreEvent, Team } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateMatchScore } from "@/lib/scoring";
import {
  MATCH_SCORE_TYPES,
  matchScoreTypeToPrisma,
  SCORE_TYPE_LABELS,
} from "@/lib/score-types";
import type { RankingEntry, ScoreHistoryEntry } from "@/types/ranking";

function isFinishedWithScore(
  match: Match,
): match is Match & { homeGoals: number; awayGoals: number } {
  return (
    match.status === "FINISHED" &&
    match.homeGoals !== null &&
    match.awayGoals !== null
  );
}

export async function recalculateMatchScores(matchId: string): Promise<number> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { predictions: true },
  });

  if (!match || !isFinishedWithScore(match)) {
    return 0;
  }

  let updated = 0;

  for (const prediction of match.predictions) {
    const result = calculateMatchScore({
      predictedHome: prediction.homeGoals,
      predictedAway: prediction.awayGoals,
      actualHome: match.homeGoals,
      actualAway: match.awayGoals,
      phase: match.phase,
      predictedPenaltyWinnerTeamId: prediction.penaltyWinnerTeamId,
      actualPenaltyWinnerTeamId: match.penaltyWinnerTeamId,
    });

    await prisma.scoreEvent.deleteMany({
      where: {
        userId: prediction.userId,
        matchId,
        type: { in: MATCH_SCORE_TYPES },
      },
    });

    const scoreType = matchScoreTypeToPrisma(result.type);

    if (result.points > 0 && scoreType) {
      await prisma.scoreEvent.create({
        data: {
          userId: prediction.userId,
          matchId,
          points: result.points,
          type: scoreType,
        },
      });
      updated += 1;
    }
  }

  return updated;
}

export async function recalculateAllFinishedMatchScores(): Promise<void> {
  const matches = await prisma.match.findMany({
    where: {
      status: "FINISHED",
      homeGoals: { not: null },
      awayGoals: { not: null },
    },
    select: { id: true },
  });

  for (const match of matches) {
    await recalculateMatchScores(match.id);
  }
}

export async function ensureScoresUpToDate(): Promise<void> {
  await recalculateAllFinishedMatchScores();
}

function buildRankingEntries(
  users: Array<{
    id: string;
    name: string;
    scoreEvents: Array<{ points: number }>;
  }>,
): RankingEntry[] {
  const sorted = users
    .map((user) => ({
      userId: user.id,
      name: user.name,
      totalPoints: user.scoreEvents.reduce((sum, event) => sum + event.points, 0),
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name, "es"));

  return sorted.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

export async function getRanking(): Promise<RankingEntry[]> {
  await ensureScoresUpToDate();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      scoreEvents: {
        select: { points: true },
      },
    },
  });

  return buildRankingEntries(users);
}

export async function getUserRank(userId: string): Promise<RankingEntry | null> {
  const ranking = await getRanking();
  return ranking.find((entry) => entry.userId === userId) ?? null;
}

function formatMatchLabel(
  match: Match & { homeTeam: Team; awayTeam: Team },
): string {
  return `${match.homeTeam.name} vs ${match.awayTeam.name}`;
}

function serializeScoreEvent(
  event: ScoreEvent & {
    match:
      | (Match & { homeTeam: Team; awayTeam: Team })
      | null;
  },
): ScoreHistoryEntry {
  return {
    id: event.id,
    points: event.points,
    type: event.type,
    typeLabel: SCORE_TYPE_LABELS[event.type],
    createdAt: event.createdAt.toISOString(),
    match: event.match
      ? {
          id: event.match.id,
          label: formatMatchLabel(event.match),
          homeGoals: event.match.homeGoals,
          awayGoals: event.match.awayGoals,
        }
      : null,
  };
}

export async function getUserScoreHistory(
  userId: string,
): Promise<ScoreHistoryEntry[]> {
  await ensureScoresUpToDate();

  const events = await prisma.scoreEvent.findMany({
    where: { userId },
    include: {
      match: {
        include: {
          homeTeam: true,
          awayTeam: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return events.map(serializeScoreEvent);
}

export { buildRankingEntries };
