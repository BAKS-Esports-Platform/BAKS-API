import { RatingEntity } from '@app/common/models/rating.entity';
import { UpdateIntegrity } from '../dto/calculate.dto';

export interface IntegrityJob {
  ratingEntities: RatingEntity[];
  addIntegrityData: UpdateIntegrity[];
}
