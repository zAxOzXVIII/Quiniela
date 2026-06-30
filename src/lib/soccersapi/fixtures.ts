import type { SoccersApiFixture } from "@/lib/soccersapi/types";
import { soccersApiFetch } from "@/lib/soccersapi/client";

export async function fetchFixturesBySeason(
  seasonId: number,
): Promise<SoccersApiFixture[]> {
  const response = await soccersApiFetch<SoccersApiFixture[]>("/fixtures/", {
    t: "season",
    season_id: String(seasonId),
    order: "asc",
  });

  return response.data ?? [];
}

export async function fetchLeagues(): Promise<
  Array<{ id: number; name: string; id_current_season: string | null }>
> {
  const response = await soccersApiFetch<
    Array<{
      id: number;
      name: string;
      id_current_season?: string | number | null;
    }>
  >("/leagues/", {
    t: "list",
  });

  return (response.data ?? []).map((league) => ({
    id: league.id,
    name: league.name,
    id_current_season: league.id_current_season
      ? String(league.id_current_season)
      : null,
  }));
}
