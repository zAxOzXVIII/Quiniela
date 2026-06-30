import { getAppConfig } from "@/lib/config";
import { canEditChampionPick } from "@/lib/scoring";
import { prisma } from "@/lib/prisma";
import { PredictionError } from "@/lib/predictions";

export type ChampionPickSummary = {
  teamId: string;
  teamName: string;
  teamCode: string | null;
  canEdit: boolean;
};

export type ChampionTeamOption = {
  id: string;
  name: string;
  code: string | null;
  logoUrl: string | null;
};

export async function getChampionTeamOptions(): Promise<ChampionTeamOption[]> {
  return prisma.team.findMany({
    where: {
      OR: [
        { homeMatches: { some: {} } },
        { awayMatches: { some: {} } },
        { championPicks: { some: {} } },
      ],
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      code: true,
      logoUrl: true,
    },
  });
}

export async function getChampionPickForUser(
  userId: string,
): Promise<ChampionPickSummary | null> {
  const config = await getAppConfig();
  const pick = await prisma.championPick.findUnique({
    where: { userId },
    include: { team: true },
  });

  if (!pick) {
    return null;
  }

  return {
    teamId: pick.teamId,
    teamName: pick.team.name,
    teamCode: pick.team.code,
    canEdit: canEditChampionPick(config.tournamentStarted),
  };
}

export async function saveChampionPick(
  userId: string,
  teamId: string,
): Promise<ChampionPickSummary> {
  const config = await getAppConfig();

  if (!canEditChampionPick(config.tournamentStarted)) {
    throw new PredictionError(
      "El pronóstico de campeón ya está cerrado.",
      403,
    );
  }

  const team = await prisma.team.findUnique({ where: { id: teamId } });

  if (!team) {
    throw new PredictionError("Equipo no válido.", 404);
  }

  const pick = await prisma.championPick.upsert({
    where: { userId },
    create: { userId, teamId },
    update: { teamId },
    include: { team: true },
  });

  return {
    teamId: pick.teamId,
    teamName: pick.team.name,
    teamCode: pick.team.code,
    canEdit: true,
  };
}
