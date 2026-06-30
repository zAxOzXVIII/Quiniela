import type { MatchStatus, TournamentPhase } from "@prisma/client";

const LIVE_STATUSES = new Set([1, 11, 12, 13, 14]);
const FINISHED_STATUSES = new Set([3, 9, 15, 31, 32]);
const POSTPONED_STATUSES = new Set([4, 5, 6, 7, 8, 10]);

export function mapSoccersApiStatus(status: number): MatchStatus {
  if (LIVE_STATUSES.has(status)) {
    return "LIVE";
  }

  if (FINISHED_STATUSES.has(status)) {
    return "FINISHED";
  }

  if (POSTPONED_STATUSES.has(status)) {
    return "POSTPONED";
  }

  return "SCHEDULED";
}

export function mapSoccersApiPhase(
  stageName?: string | null,
  roundName?: string | null,
): TournamentPhase {
  const label = `${stageName ?? ""} ${roundName ?? ""}`.toLowerCase();

  if (label.includes("third") || label.includes("3rd")) {
    return "THIRD_PLACE";
  }

  if (label.includes("semi")) {
    return "SEMI";
  }

  if (label.includes("quarter")) {
    return "QUARTER";
  }

  if (label.includes("round of 16") || label.includes("1/8")) {
    return "ROUND_OF_16";
  }

  if (label.includes("round of 32") || label.includes("1/16")) {
    return "ROUND_OF_32";
  }

  if (label.includes("final")) {
    return "FINAL";
  }

  return "GROUP";
}

export function parseSoccersApiScore(
  value: string | number | null | undefined,
): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseSoccersApiKickoff(datetime: string): Date {
  return new Date(`${datetime.replace(" ", "T")}Z`);
}

export function isSoccersFixtureDeleted(deleted?: string): boolean {
  return deleted === "1";
}
