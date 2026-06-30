"use server";

import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/auth";
import { saveChampionPick } from "@/lib/champion";
import { PredictionError } from "@/lib/predictions";

export type SaveChampionState = {
  error?: string;
  success?: boolean;
};

export async function saveChampionAction(
  _prevState: SaveChampionState,
  formData: FormData,
): Promise<SaveChampionState> {
  try {
    const user = await requireSessionUser();
    const teamId = String(formData.get("teamId") ?? "");

    if (!teamId) {
      return { error: "Selecciona un equipo campeón." };
    }

    await saveChampionPick(user.id, teamId);
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    if (error instanceof PredictionError) {
      return { error: error.message };
    }

    return { error: "No se pudo guardar tu pronóstico de campeón." };
  }
}
