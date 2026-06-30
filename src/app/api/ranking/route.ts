import { requireSessionUser } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { getRanking } from "@/lib/scores";

export async function GET() {
  try {
    await requireSessionUser();
    const ranking = await getRanking();
    return jsonOk({ ranking });
  } catch (error) {
    return handleApiError(error);
  }
}
