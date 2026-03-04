import { AbstractRepository } from '@app/common';
import { RatingEntity } from '@app/common/models/rating.entity';
import { Injectable, Logger } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class RatingRepository extends AbstractRepository<RatingEntity>(
  RatingEntity,
) {
  constructor(private readonly i18nService: I18nService) {
    super();
  }
  protected readonly logger = new Logger(RatingEntity.name);

  async findUsersWithRatingByIds(users_id: number[]): Promise<RatingEntity[]> {
    return this.repository
      .createQueryBuilder('rating')
      .leftJoin('rating.user', 'user')
      .select(['rating', 'user.id'])
      .where('user.id IN (:...users_id)', { users_id: users_id })
      .getMany();
  }

  async saveUsersRatings(rating_save: RatingEntity[]): Promise<RatingEntity[]> {
    return await this.repository.save(rating_save);
  }
}
