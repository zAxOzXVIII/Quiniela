import type { RankingEntry } from "@/types/ranking";

type RankingTableProps = {
  ranking: RankingEntry[];
  currentUserId: string;
};

export function RankingTable({ ranking, currentUserId }: RankingTableProps) {
  if (ranking.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-white/15 bg-white/5 p-6 text-center text-sm text-emerald-100/60">
        Aún no hay puntos registrados.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-black/20 text-emerald-100/60">
          <tr>
            <th className="px-4 py-3 font-medium">#</th>
            <th className="px-4 py-3 font-medium">Participante</th>
            <th className="px-4 py-3 text-right font-medium">Puntos</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((entry) => {
            const isCurrentUser = entry.userId === currentUserId;

            return (
              <tr
                key={entry.userId}
                className={
                  isCurrentUser
                    ? "border-t border-emerald-400/20 bg-emerald-500/10"
                    : "border-t border-white/5"
                }
              >
                <td className="px-4 py-3 tabular-nums text-emerald-100/70">
                  {entry.rank}
                </td>
                <td className="px-4 py-3 font-medium text-emerald-50">
                  {entry.name}
                  {isCurrentUser ? (
                    <span className="ml-2 text-xs font-normal text-emerald-300">
                      (tú)
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-right text-lg font-bold tabular-nums text-emerald-300">
                  {entry.totalPoints}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
