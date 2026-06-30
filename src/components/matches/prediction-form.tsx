"use client";

import { useActionState, useState } from "react";
import {
  savePredictionAction,
  type SavePredictionState,
} from "@/app/dashboard/actions";
import type { MatchSummary } from "@/types/match";

const initialState: SavePredictionState = {};

type PredictionFormProps = {
  match: MatchSummary;
};

export function PredictionForm({ match }: PredictionFormProps) {
  const [state, formAction, isPending] = useActionState(
    savePredictionAction,
    initialState,
  );

  const defaultHome = match.prediction?.homeGoals ?? 0;
  const defaultAway = match.prediction?.awayGoals ?? 0;
  const defaultPenaltyWinner =
    match.prediction?.penaltyWinnerTeamId ?? match.homeTeam.id;

  const [homeGoals, setHomeGoals] = useState(String(defaultHome));
  const [awayGoals, setAwayGoals] = useState(String(defaultAway));
  const [penaltyWinnerTeamId, setPenaltyWinnerTeamId] =
    useState(defaultPenaltyWinner);

  const needsPenaltyWinner =
    match.isKnockout &&
    Number(homeGoals) === Number(awayGoals) &&
    homeGoals !== "" &&
    awayGoals !== "";

  if (!match.isOpen) {
    if (match.prediction) {
      return (
        <div className="rounded-lg bg-white/5 px-4 py-3 text-center">
          <p className="text-xs uppercase tracking-wide text-emerald-100/50">
            Tu pronóstico
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-200">
            {match.prediction.homeGoals} - {match.prediction.awayGoals}
          </p>
          {match.prediction.penaltyWinnerTeamName ? (
            <p className="mt-2 text-sm text-emerald-100/70">
              Penales: {match.prediction.penaltyWinnerTeamName}
            </p>
          ) : null}
        </div>
      );
    }

    return (
      <p className="rounded-lg bg-white/5 px-4 py-3 text-center text-sm text-zinc-400">
        Sin pronóstico — cierre activo
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="matchId" value={match.id} />
      <input
        type="hidden"
        name="penaltyWinnerTeamId"
        value={needsPenaltyWinner ? penaltyWinnerTeamId : ""}
      />

      <div className="flex items-center justify-center gap-3">
        <ScoreInput
          id={`home-${match.id}`}
          name="homeGoals"
          label={match.homeTeam.code ?? match.homeTeam.name}
          value={homeGoals}
          onChange={setHomeGoals}
          disabled={isPending}
        />
        <span className="pt-5 text-lg font-medium text-emerald-100/40">-</span>
        <ScoreInput
          id={`away-${match.id}`}
          name="awayGoals"
          label={match.awayTeam.code ?? match.awayTeam.name}
          value={awayGoals}
          onChange={setAwayGoals}
          disabled={isPending}
        />
      </div>

      {needsPenaltyWinner ? (
        <fieldset className="rounded-lg border border-amber-400/20 bg-amber-950/20 px-4 py-3">
          <legend className="px-1 text-xs font-medium uppercase tracking-wide text-amber-200">
            Ganador en penales
          </legend>
          <div className="mt-2 flex flex-col gap-2">
            <PenaltyOption
              id={`pen-home-${match.id}`}
              name="penalty-preview"
              label={match.homeTeam.name}
              checked={penaltyWinnerTeamId === match.homeTeam.id}
              onChange={() => setPenaltyWinnerTeamId(match.homeTeam.id)}
              disabled={isPending}
            />
            <PenaltyOption
              id={`pen-away-${match.id}`}
              name="penalty-preview"
              label={match.awayTeam.name}
              checked={penaltyWinnerTeamId === match.awayTeam.id}
              onChange={() => setPenaltyWinnerTeamId(match.awayTeam.id)}
              disabled={isPending}
            />
          </div>
        </fieldset>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-950/40 px-3 py-2 text-center text-sm text-red-200"
        >
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className="text-center text-sm text-emerald-300">Pronóstico guardado</p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Guardando…" : match.prediction ? "Actualizar" : "Guardar"}
      </button>
    </form>
  );
}

function ScoreInput({
  id,
  name,
  label,
  value,
  onChange,
  disabled,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <label htmlFor={id} className="text-xs font-medium text-emerald-100/60">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        min={0}
        max={20}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-center text-lg font-bold tabular-nums text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
      />
    </div>
  );
}

function PenaltyOption({
  id,
  name,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  disabled: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-amber-50 hover:bg-white/5"
    >
      <input
        id={id}
        name={name}
        type="radio"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="accent-amber-400"
      />
      {label}
    </label>
  );
}
