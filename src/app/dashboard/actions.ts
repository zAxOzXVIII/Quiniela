"use server";

import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/auth";
import { saveUserPrediction } from "@/lib/matches";
import { PredictionError } from "@/lib/predictions";

export type SavePredictionState = {
  error?: string;
  success?: boolean;
};

export async function savePredictionAction(
  _prevState: SavePredictionState,
  formData: FormData,
): Promise<SavePredictionState> {
  try {
    const user = await requireSessionUser();
    const matchId = String(formData.get("matchId") ?? "");

    if (!matchId) {
      return { error: "Partido no válido." };
    }

    await saveUserPrediction(user.id, matchId, {
      homeGoals: formData.get("homeGoals"),
      awayGoals: formData.get("awayGoals"),
      penaltyWinnerTeamId: formData.get("penaltyWinnerTeamId"),
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    if (error instanceof PredictionError) {
      return { error: error.message };
    }

    return { error: "No se pudo guardar el pronóstico." };
  }
}
