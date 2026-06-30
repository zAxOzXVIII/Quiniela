"use client";

import { useState, useTransition } from "react";
import { adminSyncAction } from "@/app/dashboard/admin-actions";

export function AdminSyncButton() {
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSync() {
    setMessage(null);
    startTransition(async () => {
      const result = await adminSyncAction();
      if (result.error) {
        setIsError(true);
        setMessage(result.error);
        return;
      }

      setIsError(false);
      setMessage(result.success ?? "Sincronización completada.");
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleSync}
        disabled={isPending}
        className="w-fit rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Sincronizando…" : "Sincronizar partidos (SoccersAPI)"}
      </button>

      {message ? (
        <p
          className={
            isError
              ? "text-sm text-red-200"
              : "text-sm text-amber-100"
          }
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
