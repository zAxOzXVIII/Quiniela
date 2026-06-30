"use server";

import { redirect } from "next/navigation";
import { AuthError, syncUserFromSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || !password) {
    return { error: "Ingresa tu correo y contraseña." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user?.email) {
    return { error: "Correo o contraseña incorrectos." };
  }

  try {
    await syncUserFromSession(data.user.id, data.user.email);
  } catch (syncError) {
    await supabase.auth.signOut();
    if (syncError instanceof AuthError) {
      return { error: syncError.message };
    }
    return { error: "No se pudo validar tu cuenta. Intenta de nuevo." };
  }

  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
