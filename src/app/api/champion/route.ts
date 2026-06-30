import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  getChampionPickForUser,
  getChampionTeamOptions,
  saveChampionPick,
} from "@/lib/champion";
import { getAppConfig } from "@/lib/config";
import { PredictionError } from "@/lib/predictions";
import { canEditChampionPick } from "@/lib/scoring";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const config = await getAppConfig();
    const [pick, teams] = await Promise.all([
      getChampionPickForUser(user.id),
      getChampionTeamOptions(),
    ]);

    return jsonOk({
      pick,
      teams,
      canEdit: canEditChampionPick(config.tournamentStarted),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireSessionUser();
    const body = await request.json();
    const teamId = String(body.teamId ?? "");

    if (!teamId) {
      return jsonError("Selecciona un equipo.", 400);
    }

    const pick = await saveChampionPick(user.id, teamId);
    return jsonOk({ pick });
  } catch (error) {
    if (error instanceof PredictionError) {
      return jsonError(error.message, error.status);
    }

    return handleApiError(error);
  }
}
