"use server";

import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/auth";
import { syncMatchesFromSoccersApi } from "@/lib/sync";

export type AdminSyncState = {
  error?: string;
  success?: string;
};

export async function adminSyncAction(): Promise<AdminSyncState> {
  try {
    const user = await requireSessionUser();

    if (user.role !== "ADMIN") {
      return { error: "Solo administradores pueden sincronizar." };
    }

    const result = await syncMatchesFromSoccersApi();

    revalidatePath("/dashboard");
    revalidatePath("/ranking");

    return {
      success: `Sincronizados ${result.upserted} partidos (temporada ${result.seasonId}).`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "No se pudo sincronizar con SoccersAPI.",
    };
  }
}
