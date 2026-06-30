import type { MatchStatus } from "@prisma/client";
import { getAppConfig } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { recalculateAllFinishedMatchScores } from "@/lib/scores";
import { fetchFixturesBySeason } from "@/lib/soccersapi/fixtures";
import {
  isSoccersFixtureDeleted,
  mapSoccersApiPhase,
  mapSoccersApiStatus,
  parseSoccersApiKickoff,
  parseSoccersApiScore,
} from "@/lib/soccersapi/mappers";
import type { SoccersApiFixture } from "@/lib/soccersapi/types";

export type SyncResult = {
  seasonId: number;
  fetched: number;
  upserted: number;
  skipped: number;
  scoresRecalculated: boolean;
  tournamentStarted: boolean;
};

export class SyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SyncError";
  }
}

export async function resolveSeasonId(): Promise<number> {
  const config = await getAppConfig();
  const fromConfig = config.soccersApiSeasonId;
  const fromEnv = Number(process.env.SOCCERS_API_SEASON_ID);

  const seasonId = fromConfig ?? (Number.isFinite(fromEnv) ? fromEnv : null);

  if (!seasonId) {
    throw new SyncError(
      "Configura SOCCERS_API_SEASON_ID en .env o soccersApiSeasonId en app_config.",
    );
  }

  return seasonId;
}

async function upsertTeam(team: SoccersApiFixture["teams"]["home"]) {
  return prisma.team.upsert({
    where: { apiFootballId: team.id },
    update: {
      name: team.name,
      code: team.short_code ?? null,
      logoUrl: team.img ?? null,
    },
    create: {
      apiFootballId: team.id,
      name: team.name,
      code: team.short_code ?? null,
      logoUrl: team.img ?? null,
    },
  });
}

function getMatchGoals(
  fixture: SoccersApiFixture,
  status: MatchStatus,
): { homeGoals: number | null; awayGoals: number | null } {
  if (status !== "FINISHED") {
    return { homeGoals: null, awayGoals: null };
  }

  return {
    homeGoals: parseSoccersApiScore(fixture.scores.home_score),
    awayGoals: parseSoccersApiScore(fixture.scores.away_score),
  };
}

async function upsertFixture(fixture: SoccersApiFixture): Promise<boolean> {
  if (isSoccersFixtureDeleted(fixture.deleted)) {
    return false;
  }

  const [homeTeam, awayTeam] = await Promise.all([
    upsertTeam(fixture.teams.home),
    upsertTeam(fixture.teams.away),
  ]);

  const status = mapSoccersApiStatus(fixture.status);
  const { homeGoals, awayGoals } = getMatchGoals(fixture, status);

  let penaltyWinnerTeamId: string | null = null;

  if (
    status === "FINISHED" &&
    homeGoals !== null &&
    awayGoals !== null &&
    homeGoals === awayGoals &&
    fixture.winner_team_id
  ) {
    const winnerApiId = Number(fixture.winner_team_id);
    const winnerTeam = await prisma.team.findUnique({
      where: { apiFootballId: winnerApiId },
    });
    penaltyWinnerTeamId = winnerTeam?.id ?? null;
  }

  await prisma.match.upsert({
    where: { apiFootballId: fixture.id },
    update: {
      homeTeamId: homeTeam.id,
      awayTeamId: awayTeam.id,
      kickoffAt: parseSoccersApiKickoff(fixture.time.datetime),
      phase: mapSoccersApiPhase(fixture.stage_name, fixture.round_name),
      homeGoals,
      awayGoals,
      penaltyWinnerTeamId,
      status,
    },
    create: {
      apiFootballId: fixture.id,
      homeTeamId: homeTeam.id,
      awayTeamId: awayTeam.id,
      kickoffAt: parseSoccersApiKickoff(fixture.time.datetime),
      phase: mapSoccersApiPhase(fixture.stage_name, fixture.round_name),
      homeGoals,
      awayGoals,
      penaltyWinnerTeamId,
      status,
    },
  });

  return true;
}

async function markTournamentStartedIfNeeded(): Promise<boolean> {
  const config = await getAppConfig();

  if (config.tournamentStarted) {
    return true;
  }

  const startedMatch = await prisma.match.findFirst({
    where: {
      OR: [{ status: "LIVE" }, { status: "FINISHED" }],
    },
    orderBy: { kickoffAt: "asc" },
  });

  if (!startedMatch) {
    return false;
  }

  await prisma.appConfig.update({
    where: { id: "default" },
    data: { tournamentStarted: true },
  });

  return true;
}

export async function syncMatchesFromSoccersApi(): Promise<SyncResult> {
  const seasonId = await resolveSeasonId();
  const fixtures = await fetchFixturesBySeason(seasonId);

  let upserted = 0;
  let skipped = 0;

  for (const fixture of fixtures) {
    const saved = await upsertFixture(fixture);
    if (saved) {
      upserted += 1;
    } else {
      skipped += 1;
    }
  }

  await recalculateAllFinishedMatchScores();
  const tournamentStarted = await markTournamentStartedIfNeeded();

  const leagueId = Number(process.env.SOCCERS_API_LEAGUE_ID);
  await prisma.appConfig.update({
    where: { id: "default" },
    data: {
      soccersApiSeasonId: seasonId,
      ...(Number.isFinite(leagueId) ? { soccersApiLeagueId: leagueId } : {}),
    },
  });

  return {
    seasonId,
    fetched: fixtures.length,
    upserted,
    skipped,
    scoresRecalculated: true,
    tournamentStarted,
  };
}
