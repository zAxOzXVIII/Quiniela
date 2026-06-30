import type { User as PrismaUser } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export type AppUser = PrismaUser;

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly code: "UNAUTHORIZED" | "NOT_REGISTERED",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Links the Supabase session to an existing Prisma user (matched by email).
 * Admin must pre-create the user in both Supabase Auth and the database.
 */
export async function syncUserFromSession(
  supabaseId: string,
  email: string,
): Promise<AppUser> {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findFirst({
    where: {
      email: { equals: normalizedEmail, mode: "insensitive" },
    },
  });

  if (!existing) {
    throw new AuthError(
      "Tu cuenta no está registrada en la quiniela. Contacta al administrador.",
      "NOT_REGISTERED",
    );
  }

  if (existing.supabaseId && existing.supabaseId !== supabaseId) {
    throw new AuthError(
      "Esta cuenta ya está vinculada a otro usuario.",
      "UNAUTHORIZED",
    );
  }

  if (!existing.supabaseId) {
    return prisma.user.update({
      where: { id: existing.id },
      data: { supabaseId },
    });
  }

  return existing;
}

export async function getSessionUser(): Promise<AppUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  try {
    return await syncUserFromSession(user.id, user.email);
  } catch (error) {
    if (error instanceof AuthError && error.code === "NOT_REGISTERED") {
      return null;
    }
    throw error;
  }
}

export async function requireSessionUser(): Promise<AppUser> {
  const user = await getSessionUser();

  if (!user) {
    throw new AuthError("Debes iniciar sesión.", "UNAUTHORIZED");
  }

  return user;
}
