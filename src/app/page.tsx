import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { APP_NAME, SCORING_RULES } from "@/lib/constants";

export default async function Home() {
  const user = await getSessionUser();
  return (
    <div className="min-h-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-zinc-950 text-white">
      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-16">
        <header className="flex flex-col gap-4">
          <p className="text-sm font-medium uppercase tracking-widest text-emerald-300">
            FIFA World Cup 2026
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {APP_NAME}
          </h1>
          <p className="max-w-2xl text-lg text-emerald-100/80">
            Pronostica marcadores, elige al campeón y compite con tu grupo.
            Los puntos se calculan automáticamente según los resultados reales.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-emerald-950 transition hover:bg-emerald-400"
              >
                Ir a mi panel
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-emerald-950 transition hover:bg-emerald-400"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <ScoreCard label="Marcador exacto" points={SCORING_RULES.exact} />
          <ScoreCard label="Goles + resultado" points={SCORING_RULES.goals} />
          <ScoreCard label="Ganador / empate" points={SCORING_RULES.result} />
          <ScoreCard label="Campeón" points={SCORING_RULES.champion} />
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <h2 className="mb-3 text-xl font-semibold">Estado del proyecto</h2>
          <ul className="space-y-2 text-emerald-100/90">
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Stack inicializado (Next.js + Prisma)
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Lógica de puntuación implementada
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Auth con Supabase
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Pronósticos por partido
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Ranking en tiempo real
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Sync automático SoccersAPI
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-4 text-sm text-emerald-100/70">
          <p>
            Consulta las reglas completas en{" "}
            <code className="rounded bg-white/10 px-2 py-0.5">docs/REGLAS.md</code>
          </p>
        </div>
      </main>
    </div>
  );
}

function ScoreCard({ label, points }: { label: string; points: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <p className="text-3xl font-bold text-emerald-300">{points} pts</p>
      <p className="mt-1 text-sm text-emerald-100/70">{label}</p>
    </div>
  );
}
