import { AbstractRepository, ServersRegions } from '@app/common';
import {
  DataDto,
  DataMetaDto,
  OneDataDto,
} from '@app/common/contracts/pagination';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindOptionsWhere } from 'typeorm';
import { TakeTeamsDto } from '../dto/take-teams-data.dto';
import { TeamsPaginationDto } from '../dto/team-pagination.dto';
import { TeamPlayerEntity, TeamRoleEnum } from '../entities/members.entity';
import { TeamEntity } from '../entities/team.entity';

@Injectable()
export class TeamRepo extends AbstractRepository<TeamEntity>(TeamEntity) {
  @Inject() private readonly i18nService: I18nService;
  protected readonly logger = new Logger(TeamEntity.name);

  async teamMemberCheck(
    user_id: number,
    slug: string,
    role?: TeamRoleEnum[],
    status?: boolean,
  ): Promise<boolean> {
    const checker = this.repository
      .createQueryBuilder('team')
      .andWhere('team.slug = :slug', {
        slug: slug,
      })
      .leftJoin('team.players', 'players')
      .andWhere('players.user_id = :user', {
        user: user_id,
      });
    if (role && role.length > 0) {
      checker.andWhere('players.role IN (:...role)', {
        role: role,
      });
    }
    if (status !== undefined) {
      checker.andWhere('players.confirmed = :confirmed', {
        confirmed: status,
      });
    }
    return await checker.getExists();
  }

  async findTeamsInfo(takeTeams: TakeTeamsDto) {
    const entity = this.repository
      .createQueryBuilder('team')
      .where('team.slug IN (:...slug)', {
        slug: takeTeams.teams,
      })
      .select('team.id');

    if (takeTeams.fields && takeTeams.fields.length > 0) {
      entity.addSelect(takeTeams.fields.map((field) => `team.${field}`));
    }
    return await entity.getMany();
  }

  async findOneJoin(
    query: FindOptionsWhere<TeamEntity>,
    user?: number,
    exclude = true,
    skip_error = false,
  ) {
    const builder = this.repository
      .createQueryBuilder('team')
      .where(query)
      .orderBy('players.confirmed')
      .leftJoinAndSelect('team.players', 'players')
      .leftJoinAndMapOne(
        'team.request',
        TeamPlayerEntity,
        'req',
        'req.team = team.id AND req.user_id = :player AND req.confirmed = :status',
        { player: user, status: false },
      );
    if (exclude) {
      builder.andWhere('players.confirmed IS TRUE');
    }
    const document = await builder.getOne();
    if (!document && !skip_error) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const info = new OneDataDto<TeamEntity>(document, exclude);
    return info.data;
  }

  async findAllTeams(
    pagination: TeamsPaginationDto,
    user?: number,
    includePersonalData = false,
  ): Promise<DataDto<TeamEntity>> {
    const teamQuery = this.repository
      .createQueryBuilder('team')
      .innerJoin('team.players', 'player')
      .skip(pagination.skip)
      .take(pagination.take);

    if (!includePersonalData) {
      teamQuery.where('player.confirmed = :conf', { conf: true });
    }

    if (user && includePersonalData) {
      teamQuery
        .where('player.user_id = :id', { id: user })
        .leftJoinAndMapOne(
          'team.request',
          TeamPlayerEntity,
          'req',
          'req.team = team.id AND req.user_id = :player AND req.confirmed = :status',
          { player: user, status: false },
        )
        .loadRelationCountAndMap(
          'team.participants_aproved',
          'team.players',
          'part',
          (qb) =>
            qb.andWhere('part.confirmed = :confirmed', { confirmed: true }),
        )
        .addSelect((subQuery) => {
          return subQuery
            .select('COUNT(c.id)', 'request')
            .from(TeamPlayerEntity, 'c')
            .where('c.team.id = team.id')
            .andWhere('c.user_id = :id AND c.confirmed = :status', {
              id: user,
              status: false,
            });
        }, 'request')
        .addOrderBy('request', 'DESC');
    } else {
      teamQuery.orderBy('team.id', pagination.order);
    }

    if (pagination.regions) {
      const regionsArray: ServersRegions[] = JSON.parse(pagination.regions);
      const validRegions = regionsArray.filter((region) =>
        Object.values(ServersRegions).includes(region),
      );
      if (validRegions.length > 0) {
        teamQuery.andWhere('team.region IN (:...regions)', {
          regions: validRegions,
        });
      }
    }

    if (pagination.role) {
      teamQuery.andWhere('player.role = :role', { role: pagination.role });
    }

    if (user && includePersonalData) {
      teamQuery.andWhere('player.user_id = :id', { id: user });
    }

    if (pagination.search) {
      teamQuery.andWhere('team.name ILIKE :search', {
        search: `%${pagination.search}%`,
      });
    }

    const itemCount = await teamQuery.getCount();
    const { entities } = await teamQuery.getRawAndEntities();
    const newsMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<TeamEntity>(entities, newsMetaDto, !includePersonalData);
  }
}
