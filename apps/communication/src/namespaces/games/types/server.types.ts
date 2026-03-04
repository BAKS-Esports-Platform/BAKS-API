import MatchResult from '@app/common/data-types/enums/match-result.enum';

export type TServerFinishedData = {
  team_score_first_team: string;
  team_score_second_team: string;
};
export type TResult = {
  id: string;
  result: MatchResult;
  before_rating: number;
  after_rating: number;
};
export type NotifyRating = {
  result: TResult[];
};
