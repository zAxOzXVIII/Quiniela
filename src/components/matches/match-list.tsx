import { MatchCard } from "@/components/matches/match-card";
import type { MatchSummary } from "@/types/match";

type MatchListProps = {
  matches: MatchSummary[];
  lockMinutesBeforeKickoff: number;
};

export function MatchList({
  matches,
  lockMinutesBeforeKickoff,
}: MatchListProps) {
  if (matches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
        <p className="font-medium text-emerald-100">No hay partidos cargados</p>
        <p className="mt-2 text-sm text-emerald-100/60">
          El administrador debe sincronizar el calendario desde API-Football o
          cargar datos de prueba con{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5">npm run db:seed</code>
          .
        </p>
      </div>
    );
  }

  const openCount = matches.filter((match) => match.isOpen).length;
  const predictedCount = matches.filter((match) => match.prediction).length;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4 text-sm text-emerald-100/70">
        <span>{matches.length} partidos</span>
        <span>{openCount} abiertos</span>
        <span>{predictedCount} pronosticados</span>
        <span>Cierre: {lockMinutesBeforeKickoff} min antes</span>
      </div>

      <div className="grid gap-4">
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </section>
  );
}
