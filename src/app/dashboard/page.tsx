import Link from "next/link";
import { logoutAction } from "@/app/login/actions";
import { AdminSyncButton } from "@/components/admin/admin-sync-button";
import { ChampionPicker } from "@/components/champion/champion-picker";
import { MatchList } from "@/components/matches/match-list";
import { RankingTable } from "@/components/ranking/ranking-table";
import { ScoreHistory } from "@/components/ranking/score-history";
import { getSessionUser } from "@/lib/auth";
import {
  getChampionPickForUser,
  getChampionTeamOptions,
} from "@/lib/champion";
import { getAppConfig } from "@/lib/config";
import { APP_NAME } from "@/lib/constants";
import { getMatchesForUser } from "@/lib/matches";
import { getRanking, getUserScoreHistory } from "@/lib/scores";
import { canEditChampionPick } from "@/lib/scoring";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    return null;
  }

  const [
    { matches, lockMinutesBeforeKickoff },
    ranking,
    scoreHistory,
    championPick,
    championTeams,
    appConfig,
  ] = await Promise.all([
    getMatchesForUser(user.id),
    getRanking(),
    getUserScoreHistory(user.id),
    getChampionPickForUser(user.id),
    getChampionTeamOptions(),
    getAppConfig(),
  ]);

  const canEditChampion = canEditChampionPick(appConfig.tournamentStarted);

  const userRank = ranking.find((entry) => entry.userId === user.id) ?? null;

  return (
    <div className="min-h-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-zinc-950 text-white">
      <header className="border-b border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-300">
              {APP_NAME}
            </p>
            <p className="text-sm text-emerald-100/70">Hola, {user.name}</p>
          </div>
          <div className="flex items-center gap-3">
            {userRank ? (
              <div className="text-right">
                <p className="text-xs text-emerald-100/50">Tu posición</p>
                <p className="font-bold tabular-nums text-emerald-300">
                  #{userRank.rank} · {userRank.totalPoints} pts
                </p>
              </div>
            ) : null}
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-white/10 px-3 py-2 text-sm text-emerald-100 transition hover:bg-white/5"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-10">
        <section className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Tu panel</h1>
          <p className="text-emerald-100/70">
            Pronostica antes del cierre ({lockMinutesBeforeKickoff} min antes del
            inicio) y sigue tu posición en el ranking.
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Ranking</h2>
            <Link
              href="/ranking"
              className="text-sm text-emerald-300 underline-offset-2 hover:underline"
            >
              Ver completo
            </Link>
          </div>
          <RankingTable ranking={ranking.slice(0, 5)} currentUserId={user.id} />
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Tus pronósticos</h2>
          <MatchList
            matches={matches}
            lockMinutesBeforeKickoff={lockMinutesBeforeKickoff}
          />
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Historial de puntos</h2>
          <ScoreHistory scores={scoreHistory} />
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Campeón</h2>
          <ChampionPicker
            pick={championPick}
            teams={championTeams}
            canEdit={canEditChampion}
          />
        </section>

        {user.role === "ADMIN" ? (
          <section className="rounded-2xl border border-amber-400/20 bg-amber-950/20 p-6">
            <h2 className="text-lg font-semibold text-amber-200">
              Panel de administrador
            </h2>
            <p className="mt-2 text-sm text-amber-100/70">
              Importa calendario y resultados desde SoccersAPI. El cron en
              Vercel también sincroniza cada 15 minutos.
            </p>
            <div className="mt-4">
              <AdminSyncButton />
            </div>
          </section>
        ) : null}

        <Link
          href="/"
          className="text-sm text-emerald-300 underline-offset-2 hover:underline"
        >
          ← Volver al inicio
        </Link>
      </main>
    </div>
  );
}
