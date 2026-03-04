import MatchResult from '@app/common/data-types/enums/match-result.enum';

export type TResult = {
  id: number | string;
  result: MatchResult;
  before_rating: string | number;
  after_rating: string | number;
};
export class NotifyRatingDto {
  result: TResult[];
}
