"use client";

import { useActionState } from "react";
import {
  saveChampionAction,
  type SaveChampionState,
} from "@/app/dashboard/champion-actions";
import type {
  ChampionPickSummary,
  ChampionTeamOption,
} from "@/lib/champion";

const initialState: SaveChampionState = {};

type ChampionPickerProps = {
  pick: ChampionPickSummary | null;
  teams: ChampionTeamOption[];
  canEdit: boolean;
};

export function ChampionPicker({ pick, teams, canEdit }: ChampionPickerProps) {
  const [state, formAction, isPending] = useActionState(
    saveChampionAction,
    initialState,
  );

  if (!canEdit && pick) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <p className="text-xs uppercase tracking-wide text-emerald-100/50">
          Tu campeón
        </p>
        <p className="mt-2 text-xl font-semibold text-emerald-100">
          {pick.teamName}
        </p>
        <p className="mt-2 text-sm text-emerald-100/60">
          El pronóstico de campeón ya está cerrado.
        </p>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/15 bg-white/5 p-5 text-sm text-emerald-100/60">
        Sincroniza el calendario para ver los equipos disponibles.
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <label
          htmlFor="champion-team"
          className="text-sm font-medium text-emerald-100"
        >
          Elige al campeón del Mundial
        </label>
        <p className="mt-1 text-xs text-emerald-100/60">
          Puedes cambiarlo hasta que inicie el primer partido.
        </p>
        <select
          id="champion-team"
          name="teamId"
          required
          defaultValue={pick?.teamId ?? ""}
          disabled={isPending}
          className="mt-3 w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400/50"
        >
          <option value="" disabled>
            Selecciona un equipo
          </option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <p className="text-sm text-red-200">{state.error}</p>
      ) : null}

      {state.success ? (
        <p className="text-sm text-emerald-300">Campeón guardado</p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-fit rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Guardando…" : pick ? "Actualizar campeón" : "Guardar campeón"}
      </button>
    </form>
  );
}
