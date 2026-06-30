export type SoccersApiTeam = {
  id: number;
  name: string;
  short_code?: string | null;
  img?: string | null;
};

export type SoccersApiFixture = {
  id: number;
  status: number;
  status_name?: string;
  deleted?: string;
  stage_name?: string | null;
  round_name?: string | null;
  time: {
    datetime: string;
    timestamp?: number;
    timezone?: string;
  };
  teams: {
    home: SoccersApiTeam;
    away: SoccersApiTeam;
  };
  scores: {
    home_score: string | number | null;
    away_score: string | number | null;
    ft_score?: string | null;
    ps_score?: string | null;
  };
  winner_team_id?: string | number | null;
  league?: {
    id: number;
    name: string;
  };
  season_id?: string | number;
};

export type SoccersApiLeague = {
  id: number;
  name: string;
  id_current_season?: string | number | null;
};
