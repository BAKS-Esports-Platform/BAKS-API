export interface TournamentSettings {
  id: number;
  name: string;
  max_participants: number;
  status: string;
  game: GameType;
  duty: DutyType;
  regions: RegionType[];
}

export interface GameType {
  id: number;
  name: string;
  status: string;
}

export interface DutyType {
  id: number;
  name: string;
  status: string;
  players_team: number;
}

export interface RegionType {
  id: number;
  name: string;
  status: string;
}
