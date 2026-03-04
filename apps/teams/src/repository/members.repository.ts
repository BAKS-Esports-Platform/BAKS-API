import { AbstractRepository } from '@app/common';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindTeam } from '../dto/add-to-team.dto';
import { TeamPlayerEntity } from '../entities/members.entity';
@Injectable()
export class MembersRepo extends AbstractRepository<TeamPlayerEntity>(
  TeamPlayerEntity,
) {
  @Inject() private readonly i18nService: I18nService;
  protected readonly logger = new Logger(TeamPlayerEntity.name);

  async findOneJoin(finder: FindTeam, skip_error = false) {
    const document = await this.repository
      .createQueryBuilder('members')
      .where('members.user_id = :user', { user: finder.user_id })
      .andWhere('team.slug = :slug', { slug: finder.slug })
      .leftJoinAndSelect('members.team', 'team')
      .getOne();

    if (!document && !skip_error) {
      throw new NotFoundException(
        this.i18nService.t('errors.USER_NOT_EXIST', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return document;
  }

  async userEnterance(user: number) {
    return await this.repository
      .createQueryBuilder('members')
      .where('members.user_id = :user', { user: user })
      .andWhere('members.confirmed = :confirmed', { confirmed: true })
      .getCount();
  }
}
