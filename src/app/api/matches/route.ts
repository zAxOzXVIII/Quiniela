import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { getMatchesForUser } from "@/lib/matches";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const data = await getMatchesForUser(user.id);
    return jsonOk(data);
  } catch (error) {
    return handleApiError(error);
  }
}
