import { PHASE_LABELS, STATUS_LABELS } from "@/lib/labels";
import type { MatchSummary } from "@/types/match";
import { PredictionForm } from "./prediction-form";

type MatchCardProps = {
  match: MatchSummary;
};

export function MatchCard({ match }: MatchCardProps) {
  const kickoff = formatKickoff(match.kickoffAt);
  const lockLabel = match.isOpen
    ? `Cierra ${formatKickoff(match.lockAt)}`
    : match.status === "FINISHED"
      ? "Finalizado"
      : match.status === "LIVE"
        ? "En juego"
        : "Cerrado";

  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/60">
        <span>{PHASE_LABELS[match.phase]}</span>
        <span
          className={
            match.isOpen
              ? "rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300"
              : "rounded-full bg-white/10 px-2 py-0.5"
          }
        >
          {match.isOpen ? "Abierto" : STATUS_LABELS[match.status]}
        </span>
      </div>

      <div className="mb-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamName team={match.homeTeam} align="right" />
        <ScoreDisplay match={match} />
        <TeamName team={match.awayTeam} align="left" />
      </div>

      <p className="mb-4 text-center text-xs text-emerald-100/50">
        {kickoff} · {lockLabel}
      </p>

      {match.earnedPoints !== null ? (
        <p className="mb-4 text-center text-sm text-emerald-300">
          +{match.earnedPoints} pts
          {match.scoreTypeLabel ? ` · ${match.scoreTypeLabel}` : ""}
        </p>
      ) : null}

      <PredictionForm match={match} />
    </article>
  );
}

function TeamName({
  team,
  align,
}: {
  team: MatchSummary["homeTeam"];
  align: "left" | "right";
}) {
  return (
    <p
      className={`truncate text-sm font-semibold text-emerald-50 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {team.name}
    </p>
  );
}

function ScoreDisplay({ match }: { match: MatchSummary }) {
  if (match.status === "FINISHED" && match.homeGoals !== null && match.awayGoals !== null) {
    return (
      <p className="text-center text-2xl font-bold tabular-nums text-white">
        {match.homeGoals} - {match.awayGoals}
      </p>
    );
  }

  return <p className="text-center text-lg font-medium text-emerald-100/30">vs</p>;
}

function formatKickoff(iso: string): string {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
