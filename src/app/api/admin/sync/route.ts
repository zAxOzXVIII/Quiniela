import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { syncMatchesFromSoccersApi, SyncError } from "@/lib/sync";
import { SoccersApiError } from "@/lib/soccersapi/client";

export async function POST() {
  try {
    const user = await requireSessionUser();

    if (user.role !== "ADMIN") {
      return jsonError("Solo administradores pueden sincronizar.", 403);
    }

    const result = await syncMatchesFromSoccersApi();
    return jsonOk(result);
  } catch (error) {
    if (error instanceof SyncError || error instanceof SoccersApiError) {
      return jsonError(error.message, 400);
    }

    return handleApiError(error);
  }
}
