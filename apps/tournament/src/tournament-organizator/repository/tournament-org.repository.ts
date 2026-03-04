import { AbstractRepository, UserEntity } from '@app/common';
import {
  DataDto,
  DataMetaDto,
  OneDataDto,
} from '@app/common/contracts/pagination';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindOptionsWhere } from 'typeorm';
import { OrgAdminPag } from '../dto/pagination-organizator.dto';
import { TournamentOrgAdminEntity } from '../entities/tournament-org-admins.entity';
import {
  OrgStatus,
  TournamentOrganizatorEntity,
} from '../entities/tournament-org.entity';
import { TournamentStatus } from '../../entities/tournament.entity';
@Injectable()
export class TournamentOrganizatorRepoisitory extends AbstractRepository<TournamentOrganizatorEntity>(
  TournamentOrganizatorEntity,
) {
  @Inject() private readonly i18nService: I18nService;
  protected readonly logger = new Logger(TournamentOrganizatorRepoisitory.name);

  async adminOrg(
    author: number,
    slug: string,
    tour_slug = false,
    status?: OrgStatus[],
    exist = true,
  ): Promise<boolean> {
    const checker = this.repository.createQueryBuilder('org');
    if (tour_slug) {
      checker
        .innerJoin('org.tournaments', 'tour')
        .andWhere('tour.slug = :slug', {
          slug: slug,
        });
    } else {
      checker.andWhere('org.slug = :slug', {
        slug: slug,
      });
    }
    checker
      .innerJoin('org.admins', 'admin')
      .andWhere('admin.user_id = :author AND admin.confirmed = :exist', {
        author: author,
        exist: exist,
      });
    if (status && status.length > 0) {
      checker.andWhere('org.status IN (:...status)', {
        status: status,
      });
    }
    return checker.getExists();
  }

  async findExistOrgs(
    status: OrgStatus,
  ): Promise<TournamentOrganizatorEntity[]> {
    return this.repository
      .createQueryBuilder('org')
      .where('org.status != :status', {
        status: status,
      })
      .select(['org.name'])
      .getMany();
  }

  async findAuto(status: OrgStatus): Promise<TournamentOrganizatorEntity[]> {
    return await this.repository
      .createQueryBuilder('org')
      .where('org.status != :status', {
        status: status,
      })
      .getMany();
  }

  async findAllInstance(
    pagination: OrgAdminPag,
    exclude = true,
    user?: UserEntity,
  ): Promise<DataDto<TournamentOrganizatorEntity>> {
    const tournamentQuery = this.repository.createQueryBuilder('org');
    tournamentQuery.skip(pagination.skip).take(pagination.take);

    if (pagination.filter) {
      for (const key in pagination.filter) {
        tournamentQuery.andWhere(`${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }

    if (pagination.search) {
      tournamentQuery.andWhere(
        '(org.name ILIKE :search OR org.description ILIKE :description)',
        {
          search: `%${pagination.search}%`,
          description: `%${pagination.search}%`,
        },
      );
    }

    if (!exclude && user) {
      tournamentQuery
        .innerJoin('org.admins', 'admin')
        .andWhere('admin.user_id = :id', { id: user.id })
        .leftJoinAndMapOne(
          'org.request',
          TournamentOrgAdminEntity,
          'req',
          'req.organizator = org.id AND req.user_id = :user AND req.confirmed = :confirmed',
          { user: user.id, confirmed: false },
        )
        .addSelect((subQuery) => {
          return subQuery
            .select('COUNT(c.id)', 'request')
            .from(TournamentOrgAdminEntity, 'c')
            .where('c.organizator.id = org.id')
            .andWhere('c.user_id = :id AND c.confirmed = :confirmed', {
              id: user.id,
              confirmed: false,
            });
        }, 'request')
        .addOrderBy('request', 'DESC');
    } else {
      tournamentQuery.orderBy('org.id', pagination.order);
    }

    const itemCount = await tournamentQuery.getCount();
    const { entities } = await tournamentQuery.getRawAndEntities();

    const tournamentMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<TournamentOrganizatorEntity>(
      entities,
      tournamentMetaDto,
      exclude,
    );
  }

  async findOneJoin(
    query: FindOptionsWhere<TournamentOrganizatorEntity>,
    exclude = true,
    skip_error = false,
    user?: UserEntity,
  ) {
    const builder = this.repository
      .createQueryBuilder('org')
      .where(query)
      .leftJoinAndSelect(
        'org.tournaments',
        'tournaments',
        'tournaments.status IN (:...tour_status)',
        {
          tour_status: [
            TournamentStatus.confirmed,
            TournamentStatus.finished,
            TournamentStatus.on_payment,
            TournamentStatus.on_going,
          ],
        },
      )
      .leftJoinAndSelect('tournaments.settings', 'settings')
      .leftJoinAndSelect('settings.game', 'game')
      .leftJoinAndSelect('settings.duty', 'duty')
      .leftJoinAndSelect('settings.regions', 'regions');
    if (user) {
      builder.leftJoinAndMapOne(
        'org.request',
        TournamentOrgAdminEntity,
        'req',
        'req.organizator = org.id AND req.user_id = :user AND req.confirmed = :status',
        { user: user.id, status: false },
      );
    }
    if (exclude) {
      builder.leftJoinAndSelect(
        'org.admins',
        'admin',
        'admin.confirmed = :confirmed',
        { confirmed: true },
      );
    } else if (!exclude) {
      builder.leftJoinAndSelect('org.admins', 'admin');
    }
    const document = await builder.getOne();
    if (!document && !skip_error) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const info = new OneDataDto<TournamentOrganizatorEntity>(document, exclude);
    return info.data;
  }

  async findOrgAdmin(
    query: FindOptionsWhere<TournamentOrganizatorEntity>,
    user: number,
  ) {
    return await this.repository
      .createQueryBuilder('org')
      .leftJoin('org.admins', 'admin')
      .select(['org.id', 'org.slug'])
      .addSelect(`CAST(COUNT(admin.id) AS INT)`, 'adminCount')
      .addSelect(
        `CASE WHEN SUM(CASE WHEN admin.user_id = :userId THEN 1 ELSE 0 END) > 0 THEN TRUE ELSE FALSE END`,
        'userExists',
      )
      .setParameter('userId', user)
      .where(query)
      .addGroupBy('org.id')
      .getRawOne();
  }
}
