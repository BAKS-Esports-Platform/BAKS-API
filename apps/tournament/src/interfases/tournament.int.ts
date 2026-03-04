import { TournamentStatus } from '../entities/tournament.entity';

export interface TourTags {
  regions: string[];
  games: string[];
  duties: string[];
}

export interface QueryFindOne {
  slug: string;
  status?: TournamentStatus;
}

export interface TourSlots {
  players_max: number;
  free_slots: number;
}
