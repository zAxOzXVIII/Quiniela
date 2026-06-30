import type { ScoreHistoryEntry } from "@/types/ranking";

type ScoreHistoryProps = {
  scores: ScoreHistoryEntry[];
};

export function ScoreHistory({ scores }: ScoreHistoryProps) {
  if (scores.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-white/15 bg-white/5 p-6 text-center text-sm text-emerald-100/60">
        Tus puntos aparecerán aquí cuando se registren resultados.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {scores.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-emerald-50">
              {entry.match?.label ?? "Puntos especiales"}
            </p>
            <p className="text-xs text-emerald-100/60">
              {entry.typeLabel}
              {entry.match &&
              entry.match.homeGoals !== null &&
              entry.match.awayGoals !== null
                ? ` · Resultado ${entry.match.homeGoals}-${entry.match.awayGoals}`
                : ""}
            </p>
          </div>
          <p className="shrink-0 text-xl font-bold tabular-nums text-emerald-300">
            +{entry.points}
          </p>
        </li>
      ))}
    </ul>
  );
}
