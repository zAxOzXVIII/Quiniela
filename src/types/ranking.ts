export type RankingEntry = {
  rank: number;
  userId: string;
  name: string;
  totalPoints: number;
};

export type ScoreHistoryEntry = {
  id: string;
  points: number;
  type: string;
  typeLabel: string;
  createdAt: string;
  match: {
    id: string;
    label: string;
    homeGoals: number | null;
    awayGoals: number | null;
  } | null;
};
