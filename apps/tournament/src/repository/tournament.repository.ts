import {
  AbstractRepository,
  UserEntity,
  applyDateConditions,
} from '@app/common';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  TournamentStatus,
  TournamentsEntity,
} from '../entities/tournament.entity';

import {
  DataDto,
  DataMetaDto,
  OneDataDto,
  PaginationDto,
} from '@app/common/contracts/pagination';
import { isValidDecimal } from 'apps/tournament/@utils/decimal.utils';
import { I18nContext, I18nService } from 'nestjs-i18n';
import {
  TogsTourPag,
  TourFeePag,
  TournamentsOrgPagination,
} from '../dto/pagination-tournament.dto';
import { ParticipantEntity } from '../entities/participant.entity';
import {
  QueryFindOne,
  TourSlots,
  TourTags,
} from '../interfases/tournament.int';
import { TournamentWithRequest } from '../interfases/tour-with-req.int';

@Injectable()
export class TournamentsRepository extends AbstractRepository<TournamentsEntity>(
  TournamentsEntity,
) {
  protected readonly logger = new Logger(TournamentsRepository.name);
  private readonly i18nService: I18nService;

  async freeSlots(slug: string): Promise<TourSlots> {
    return await this.repository
      .createQueryBuilder('tour')
      .leftJoin(
        'tour.participant',
        'participant',
        'participant.confirmed = :conf OR participant.id IS NULL',
        { conf: true },
      )
      .innerJoin('tour.settings', 'sets')
      .innerJoin('sets.duty', 'duty')
      .where(
        'tour.slug = :slug AND tour.status = :stat AND tour.private = :privat',
        { slug: slug, stat: TournamentStatus.confirmed, privat: false },
      )
      .groupBy('tour.teams_limit, duty.players_team')
      .select([
        '(tour.teams_limit * duty.players_team - COALESCE(COUNT(participant.id), 0)) AS free_slots',
        'duty.players_team AS players_max',
      ])
      .getRawOne();
  }

  async findAllOrg(
    pagination: TournamentsOrgPagination,
    slug?: string,
    exclude = true,
    user?: UserEntity,
  ): Promise<DataDto<TournamentsEntity>> {
    const tournamentQuery = this.repository.createQueryBuilder('tour');
    tournamentQuery
      .orderBy('tour.start_at', pagination.order)
      .leftJoin('tour.organizator', 'org')
      .addSelect([
        'org.name',
        'org.slug',
        'org.avatar_image',
        'org.rank',
        'regions.name',
        'regions.id',
        'regions.image',
        'regions.description',
        'game.name',
        'game.image',
        'game.description',
        'duty.name',
        'duty.players_team',
        'duty.image',
        'duty.description',
        'sets.id',
      ])
      .leftJoin('tour.settings', 'sets')
      .leftJoin('sets.regions', 'regions')
      .leftJoin('sets.game', 'game')
      .leftJoin('sets.duty', 'duty')
      .loadRelationCountAndMap('tour.participants', 'tour.participant')
      .loadRelationCountAndMap(
        'tour.participants_aproved',
        'tour.participant',
        'part',
        (qb) => qb.andWhere('part.confirmed = :confirmed', { confirmed: true }),
      )
      .skip(pagination.skip)
      .take(pagination.take);

    if (slug) {
      tournamentQuery.where('org.slug = :slug', {
        slug: slug,
      });
    } else {
      tournamentQuery.where('tour.status IN (:...statuses)', {
        statuses: [
          TournamentStatus.confirmed,
          TournamentStatus.finished,
          TournamentStatus.on_payment,
        ],
      });
    }

    if (pagination.start_at) {
      applyDateConditions(
        tournamentQuery,
        pagination.start_at,
        'tour.start_at',
      );
    }

    if (pagination.end_registration) {
      applyDateConditions(
        tournamentQuery,
        pagination.end_registration,
        'tour.end_registration',
      );
    }

    if (pagination.fee) {
      const fee_obj: TourFeePag = JSON.parse(pagination.fee);
      switch (true) {
        case !fee_obj.exist:
          tournamentQuery.andWhere('tour.fee IS NULL OR tour.fee = 0');
          break;
        case fee_obj.exist && isValidDecimal(fee_obj.min) && !fee_obj.max:
          tournamentQuery.andWhere('tour.fee >= :min', { min: fee_obj.min });
          break;
        case fee_obj.exist && isValidDecimal(fee_obj.max) && !fee_obj.min:
          tournamentQuery.andWhere('tour.fee <= :max', { max: fee_obj.max });
        case fee_obj.exist &&
          isValidDecimal(fee_obj.max) &&
          isValidDecimal(fee_obj.min):
          tournamentQuery.andWhere('tour.fee <= :max AND tour.fee >= :min', {
            max: fee_obj.max,
            min: fee_obj.min,
          });
        default:
          break;
      }
    }

    if (pagination.statuses) {
      tournamentQuery.andWhere('tour.status IN (:...statuses)', {
        statuses: JSON.parse(pagination.statuses),
      });
    }

    if (pagination.regions) {
      tournamentQuery.andWhere('regions.name IN (:...regions)', {
        regions: JSON.parse(pagination.regions),
      });
    }

    if (pagination.filter) {
      for (const key in pagination.filter) {
        tournamentQuery.andWhere(`${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }

    if (pagination.search) {
      tournamentQuery.andWhere(
        '(tour.name ILIKE :search OR tour.description ILIKE :description OR game.name ILIKE :game)',
        {
          search: `%${pagination.search}%`,
          description: `%${pagination.search}%`,
          game: `%${pagination.search}%`,
        },
      );
    }

    if (user) {
      tournamentQuery
        .innerJoin('tour.participant', 'part')
        .andWhere('part.player = :id AND part.confirmed IS TRUE', {
          id: user.id,
        });
    }

    if (user && !exclude) {
      tournamentQuery
        .orWhere('part.player = :id AND part.confirmed IS FALSE', {
          id: user.id,
        })
        .leftJoinAndMapMany(
          'tour.request',
          ParticipantEntity,
          'req',
          'req.tournament = tour.id AND req.player = :player AND req.confirmed = :status',
          { player: user.id, status: false },
        )
        .addSelect((subQuery) => {
          return subQuery
            .select('COUNT(c.id)', 'request')
            .from(ParticipantEntity, 'c')
            .where('c.tournament.id = tour.id')
            .andWhere('c.player = :id AND c.confirmed = :status', {
              id: user.id,
              status: false,
            });
        }, 'request')
        .addOrderBy('request', 'DESC');
    }

    const itemCount = await tournamentQuery.getCount();
    const { entities } = await tournamentQuery.getRawAndEntities();

    const tournamentMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<TournamentsEntity>(entities, tournamentMetaDto, exclude);
  }

  async findOneJoinTour(slug: string): Promise<TournamentsEntity> {
    return this.repository
      .createQueryBuilder('tour')
      .where('tour.slug = :slug', { slug: slug })
      .select([
        'tour.id',
        'tour.slug',
        'tour.fee',
        'regions.name',
        'regions.id',
        'sets.id',
      ])
      .leftJoin('tour.settings', 'sets')
      .leftJoin('sets.regions', 'regions')
      .getOne();
  }

  async findOneJoin(
    query: QueryFindOne,
    exclude = true,
    user: UserEntity,
  ): Promise<TournamentWithRequest> {
    const tournamentQuery = this.repository
      .createQueryBuilder('tour')
      .where('tour.slug = :slug', { slug: query.slug });
    if (query.status) {
      tournamentQuery.andWhere('tour.status = :status', {
        status: query.status,
      });
    }
    const queryTour = tournamentQuery
      .addSelect([
        'org.name',
        'org.slug',
        'org.avatar_image',
        'org.rank',
        'regions.name',
        'regions.id',
        'regions.image',
        'regions.description',
        'game.name',
        'game.image',
        'game.description',
        'duty.name',
        'duty.players_team',
        'duty.image',
        'duty.description',
        'sets.id',
      ])
      .leftJoin('tour.organizator', 'org')
      .leftJoin('tour.settings', 'sets')
      .leftJoin('sets.regions', 'regions')
      .leftJoin('sets.game', 'game')
      .leftJoin('sets.duty', 'duty')
      .loadRelationCountAndMap('tour.participants', 'tour.participant')
      .loadRelationCountAndMap(
        'tour.participants_aproved',
        'tour.participant',
        'part',
        (qb) => qb.andWhere('part.confirmed = :confirmed', { confirmed: true }),
      );
    if (user) {
      queryTour.leftJoinAndMapMany(
        'tour.request',
        ParticipantEntity,
        'req',
        'req.tournament = tour.id AND req.player = :player',
        { player: user.id },
      );
    }
    const result = await queryTour.getOne();

    const info = new OneDataDto<TournamentsEntity>(result, exclude);
    if (!info.data) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return info.data;
  }

  async findAllTags(query?: TogsTourPag): Promise<TourTags> {
    const qb = this.repository.createQueryBuilder('tour');
    if (query.org_slug) {
      qb.where('org.slug = :slug', { slug: query.org_slug }).innerJoin(
        'tour.organizator',
        'org',
      );
    }
    const result = await qb
      .select([
        'regions.name AS regions',
        'game.name AS games',
        'duty.name AS duties',
      ])
      .andWhere('tour.status = :status', {
        status: TournamentStatus.confirmed,
      })
      .innerJoin('tour.settings', 'sets')
      .innerJoin('sets.regions', 'regions')
      .innerJoin('sets.duty', 'duty')
      .innerJoin('sets.game', 'game')
      .groupBy('tour.id, regions.name, game.name, duty.name')
      .getRawMany();

    return {
      regions: [...new Set(result.map((item) => item.regions))],
      games: [...new Set(result.map((item) => item.games))],
      duties: [...new Set(result.map((item) => item.duties))],
    };
  }

  async findTeamsTourn(
    team: string,
    pagination: PaginationDto,
  ): Promise<DataDto<TournamentsEntity>> {
    const partQuery = this.repository
      .createQueryBuilder('tour')
      .leftJoinAndSelect('tour.participant', 'part')
      .leftJoin('tour.settings', 'sets')
      .leftJoin('sets.duty', 'duty')
      .leftJoin('sets.game', 'game')
      .select([
        'tour.id',
        'tour.slug',
        'tour.name',
        'tour.fee',
        'tour.status',
        'tour.avatar_image',
        'tour.header_image',
        'tour.start_at',
        'tour.end_registration',
        'tour.teams_limit',
        'part.id',
        'part.player',
        'part.team',
        'part.confirmed',
        'sets.id',
        'sets.description',
        'sets.max_participants',
        'sets.name',
        'duty.id',
        'duty.name',
        'duty.image',
        'duty.players_team',
        'duty.description',
        'game.id',
        'game.name',
        'game.image',
        'game.description',
      ])
      .loadRelationCountAndMap(
        'tour.players_aproved',
        'tour.participant',
        'part',
        (qb) => qb.andWhere('part.confirmed = :confirmed', { confirmed: true }),
      )
      .where('part.team = :team', { team: team })
      .orderBy('tour.start_at', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    const itemCount = await partQuery.getCount();
    const { entities } = await partQuery.getRawAndEntities();

    const tourMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });
    return new DataDto<TournamentsEntity>(entities, tourMetaDto, false);
  }

  async findExistTour(status: TournamentStatus): Promise<TournamentsEntity[]> {
    return this.repository
      .createQueryBuilder('tour')
      .where('tour.status != :status', {
        status: status,
      })
      .leftJoinAndSelect('tour.organizator', 'org')
      .select(['tour.name', 'org.slug'])
      .getMany();
  }

  private async getTournamentSettings(id: number) {
    return this.repository
      .createQueryBuilder('tour')
      .where('tour.id = :id', { id })
      .leftJoinAndSelect('tour.settings', 'set')
      .leftJoinAndSelect('set.game', 'game')
      .leftJoinAndSelect('set.duty', 'duty')
      .leftJoinAndSelect('set.regions', 'regions')
      .select([
        'tour.id',
        'tour.slug',
        'tour.name',
        'tour.status',
        'tour.teams_limit',
        'set.id',
        'set.name',
        'set.max_participants',
        'set.status',
        'game.id',
        'game.name',
        'game.status',
        'game.server_value',
        'duty.id',
        'duty.name',
        'duty.status',
        'duty.players_team',
        'duty.server_value',
        'regions.id',
        'regions.name',
        'regions.status',
        'regions.server_value',
      ])
      .getOne();
  }

  async takeTournamentWithPlayers(id: number, slug: string) {
    const alias = 'tour';
    return this.repository
      .createQueryBuilder(alias)
      .where(`${alias}.${id ? 'id' : 'slug'} = :uniqueData`, {
        uniqueData: id || slug,
      })
      .leftJoinAndSelect(`${alias}.participant`, 'part')
      .leftJoinAndSelect(`${alias}.settings`, 'set')
      .leftJoinAndSelect(UserEntity, 'us', `part.player = us.id`)
      .select([
        `${alias}.id`,
        `${alias}.slug`,
        `${alias}.name`,
        `${alias}.status`,
        `${alias}.created_at`,
        `${alias}.start_at`,
        `${alias}.end_registration`,
        'part.id',
        'part.player',
        'part.team',
        'part.confirmed',
        'us.steam_id as part_steam_id',
        'set.*',
      ])
      .getRawAndEntities()
      .then(async (res) => {
        const { entities, raw } = res;

        const steamIdsMap = new Map<number, string | null>(
          raw.map((el) => [el.part_player, el.part_steam_id]),
        );

        const partsMap = entities[0].participant.map((el) => ({
          ...el,
          steam_id: steamIdsMap.get(el.player),
          team_avatar: null,
        }));

        entities[0].participant = partsMap;
        entities[0].settings = (
          await this.getTournamentSettings(res.raw[0].id)
        ).settings;

        return entities[0];
      });
  }

  async findAuto(status: TournamentStatus): Promise<TournamentsEntity[]> {
    return await this.repository
      .createQueryBuilder('tour')
      .where('tour.status != :status', {
        status: status,
      })
      .getMany();
  }
}
