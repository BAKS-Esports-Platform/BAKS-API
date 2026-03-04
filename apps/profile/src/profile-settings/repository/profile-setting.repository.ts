import { AbstractRepository } from '@app/common';
import { OneDataDto } from '@app/common/contracts/pagination';
import { UserSetsEntity } from '@app/common/models/users-sets.entity';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';

@Injectable()
export class UserSetsRepository extends AbstractRepository<UserSetsEntity>(
  UserSetsEntity,
) {
  @Inject() private readonly i18nService: I18nService;
  protected readonly logger = new Logger(UserSetsRepository.name);

  async findOneByUser(user_id: number, exclude = true, skip_error = false) {
    const builder = this.repository
      .createQueryBuilder('sets')
      .where('user.id = :id', { id: user_id })
      .innerJoin('sets.user', 'user');

    const document = await builder.getOne();
    if (!document && !skip_error) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const info = new OneDataDto<UserSetsEntity>(document, exclude);
    return info.data;
  }
}
