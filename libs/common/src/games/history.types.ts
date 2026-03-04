import { EGameServerStatus, HistoryStats } from '../models';
import { RatingEntity } from '../models/rating.entity';

export namespace History {
  export type CompetitiveResult = {
    stats: HistoryStats;
    teamsNames: string[];
    result: string[];
    status: EGameServerStatus;
    additional?: unknown;
  };
  export type UpdateRating = {
    uuid: string;
    data: RatingEntity[];
  };
  export enum MatchResult {
    win = 'WIN',
    tie = 'TIE',
    lose = 'LOSE',
  }
}
