"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

type LoginFormProps = {
  next?: string;
};

export function LoginForm({ next = "/dashboard" }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-emerald-100">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isPending}
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-emerald-100/40 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
          placeholder="tu@correo.com"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="password"
          className="text-sm font-medium text-emerald-100"
        >
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isPending}
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-emerald-100/40 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
          placeholder="••••••••"
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Ingresando…" : "Iniciar sesión"}
      </button>

      <p className="text-center text-sm text-emerald-100/60">
        ¿No tienes cuenta?{" "}
        <Link href="/" className="text-emerald-300 underline-offset-2 hover:underline">
          Contacta al administrador
        </Link>
      </p>
    </form>
  );
}
