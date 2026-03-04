import { AbstractRepository } from '@app/common';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindAdmin } from '../dto/find-admin.dto';
import {
  AdminRole,
  TournamentOrgAdminEntity,
} from '../entities/tournament-org-admins.entity';
import { OrgStatus } from '../entities/tournament-org.entity';

@Injectable()
export class TournamentOrgAdmRepo extends AbstractRepository<TournamentOrgAdminEntity>(
  TournamentOrgAdminEntity,
) {
  @Inject() private readonly i18nService: I18nService;
  protected readonly logger = new Logger(TournamentOrgAdmRepo.name);

  async isPermOrg(
    user: number,
    slug: string,
    role: AdminRole[],
  ): Promise<boolean> {
    return this.repository
      .createQueryBuilder('admins')
      .innerJoin('admins.organizator', 'org')
      .andWhere('org.slug = :slug', {
        slug: slug,
      })
      .andWhere('admins.user_id = :id AND role IN (:...roles)', {
        id: user,
        roles: role,
      })
      .getExists();
  }

  async statusAdmins(
    user_id: number,
    org_status: OrgStatus[],
  ): Promise<TournamentOrgAdminEntity> {
    return await this.repository
      .createQueryBuilder('admins')
      .innerJoin('admins.organizator', 'org')
      .where('org.status IN (:...org_status)', { org_status: org_status })
      .andWhere('admins.user_id = :user', {
        user: user_id,
      })
      .select(['admins.id', 'org.id', 'org.name', 'org.status'])
      .getOne();
  }

  async findOneJoin(finder: FindAdmin, skip_error = false) {
    const document = await this.repository
      .createQueryBuilder('admins')
      .where('admins.user_id = :user', { user: finder.user_id })
      .andWhere('org.slug = :slug', { slug: finder.slug })
      .leftJoinAndSelect('admins.organizator', 'org')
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
}
