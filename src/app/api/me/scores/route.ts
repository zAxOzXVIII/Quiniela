import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { getUserScoreHistory } from "@/lib/scores";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const scores = await getUserScoreHistory(user.id);
    return jsonOk({ scores });
  } catch (error) {
    return handleApiError(error);
  }
}
