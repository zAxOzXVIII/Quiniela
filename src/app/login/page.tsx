import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { LoginForm } from "./login-form";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;

  return (
    <div className="min-h-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-zinc-950 text-white">
      <main className="mx-auto flex min-h-full max-w-md flex-col justify-center gap-8 px-6 py-16">
        <header className="flex flex-col gap-2 text-center">
          <Link
            href="/"
            className="text-sm font-medium uppercase tracking-widest text-emerald-300 hover:text-emerald-200"
          >
            FIFA World Cup 2026
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
          <p className="text-emerald-100/70">Inicia sesión para pronosticar</p>
        </header>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <LoginForm next={next} />
        </section>
      </main>
    </div>
  );
}
