import Link from "next/link";
import { logoutAction } from "@/app/login/actions";
import { RankingTable } from "@/components/ranking/ranking-table";
import { getSessionUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import { getRanking } from "@/lib/scores";

export default async function RankingPage() {
  const user = await getSessionUser();

  if (!user) {
    return null;
  }

  const ranking = await getRanking();

  return (
    <div className="min-h-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-zinc-950 text-white">
      <header className="border-b border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-300">
              {APP_NAME}
            </p>
            <p className="text-sm text-emerald-100/70">Tabla de posiciones</p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-emerald-100 transition hover:bg-white/5"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-10">
        <section className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Ranking</h1>
          <p className="text-emerald-100/70">
            Clasificación general del grupo. Se actualiza al registrarse
            resultados.
          </p>
        </section>

        <RankingTable ranking={ranking} currentUserId={user.id} />

        <Link
          href="/dashboard"
          className="text-sm text-emerald-300 underline-offset-2 hover:underline"
        >
          ← Volver al panel
        </Link>
      </main>
    </div>
  );
}
