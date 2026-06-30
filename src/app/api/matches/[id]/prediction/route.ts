import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { getMatchForUser, saveUserPrediction } from "@/lib/matches";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireSessionUser();
    const { id } = await context.params;
    const match = await getMatchForUser(user.id, id);

    if (!match) {
      return jsonError("Partido no encontrado.", 404);
    }

    return jsonOk({ match, prediction: match.prediction });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await requireSessionUser();
    const { id } = await context.params;
    const body = await request.json();
    const prediction = await saveUserPrediction(user.id, id, body);

    return jsonOk({ prediction });
  } catch (error) {
    return handleApiError(error);
  }
}
