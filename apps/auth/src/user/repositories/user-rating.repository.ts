import { AbstractRepository } from '@app/common';
import { RatingEntity } from '@app/common/models/rating.entity';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class UserRatingRepository extends AbstractRepository<RatingEntity>(
  RatingEntity,
) {
  protected readonly logger = new Logger(RatingEntity.name);
}
