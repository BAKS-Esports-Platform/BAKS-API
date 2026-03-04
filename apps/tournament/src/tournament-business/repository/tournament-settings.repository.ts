import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import * as moment from 'moment';
import {
  ParametrStatus,
  TournamentBracketFormatGroup,
  TournamentBracketFormatPlayOff,
  TournamentCompetitiveDutyFormat,
  TournamentGames,
  TournamentRegularGamesGroup,
  TournamentRegularGamesPlayoff,
  TournamentServerRegion,
  TournamentSettingsEntity,
} from '../entities/tournament-settings.entity';
import { UpdateSettingClass } from '../dto/update-tournament-settings.dto';
import { TournamentsSettingsPagination } from '../dto/pagination-tournament-setting.dto';
import { DataDto, DataMetaDto } from '@app/common/contracts/pagination';

@Injectable()
export class TournamentSettingsRepoisitory extends AbstractRepository<TournamentSettingsEntity>(
  TournamentSettingsEntity,
) {
  protected readonly logger = new Logger(TournamentSettingsRepoisitory.name);
  private joinProperties = [
    { property: 'game', alias: 'game' },
    { property: 'duty', alias: 'duty' },
    { property: 'group_format', alias: 'group_format' },
    { property: 'group_bracket', alias: 'group_bracket' },
    { property: 'playoff_format', alias: 'playoff_format' },
    { property: 'playoff_bracket', alias: 'playoff_bracket' },
    { property: 'regions', alias: 'regions' },
  ];

  async safeUpdate(
    updated_data: UpdateSettingClass,
    target?: TournamentSettingsEntity,
  ): Promise<TournamentSettingsEntity> {
    const creation_date = new Date();
    if (updated_data.regions) {
      const updated_settings = {
        ...updated_data,
        created_at: moment(creation_date).toISOString(),
        author: updated_data.author.id,
      };
      const returnedTarget = Object.assign(target, updated_settings);
      return await this.repository.save(returnedTarget);
    }
    return this.update(
      { id: updated_data.id },
      {
        ...updated_data,
        created_at: moment(creation_date).toISOString(),
        author: updated_data.author.id,
      },
      {
        relations: [
          'duty',
          'game',
          'group_bracket',
          'group_format',
          'playoff_bracket',
          'playoff_format',
          'regions',
        ],
      },
    );
  }

  async findAllInstance(
    pagination: TournamentsSettingsPagination,
  ): Promise<DataDto<TournamentSettingsEntity>> {
    const tournamentQuery = this.repository.createQueryBuilder('tour-set');

    for (const joinProp of this.joinProperties) {
      tournamentQuery.leftJoinAndSelect(
        `tour-set.${joinProp.property}`,
        joinProp.alias,
      );
    }

    tournamentQuery
      .orderBy('tour-set.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.filter) {
      for (const key in pagination.filter) {
        tournamentQuery.andWhere(`${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }

    if (pagination.search) {
      tournamentQuery.andWhere(
        '(tour_set.name ILIKE :search OR tour_set.description ILIKE :description)',
        {
          search: `%${pagination.search}%`,
          description: `%${pagination.search}%`,
        },
      );
    }

    if (pagination.status) {
      tournamentQuery.andWhere('tour-set.status = :status', {
        status: pagination.status,
      });
    }

    const itemCount = await tournamentQuery.getCount();
    const { entities } = await tournamentQuery.getRawAndEntities();

    const tournamentMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<TournamentSettingsEntity>(
      entities,
      tournamentMetaDto,
      false,
    );
  }

  async findAllInstanceOrg(
    pagination: TournamentsSettingsPagination,
  ): Promise<DataDto<TournamentSettingsEntity>> {
    //for cicle
    const tournamentQuery = this.repository
      .createQueryBuilder('tour-set')
      .where('tour-set.status = :production', {
        production: ParametrStatus.production,
      });

    for (const joinProp of this.joinProperties) {
      tournamentQuery
        .leftJoin(`tour-set.${joinProp.property}`, joinProp.alias)
        .addSelect([`${joinProp.alias}.name`, `${joinProp.alias}.status`]);
    }

    tournamentQuery
      .orderBy('tour-set.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.filter) {
      for (const key in pagination.filter) {
        tournamentQuery.andWhere(`${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }

    if (pagination.search) {
      tournamentQuery
        .andWhere('tour-set.name ILIKE :search', {
          search: `%${pagination.search}%`,
        })
        .orWhere('tour-set.description ILIKE :description', {
          description: `%${pagination.search}%`,
        });
    }

    const itemCount = await tournamentQuery.getCount();
    const { entities } = await tournamentQuery.getRawAndEntities();

    const tournamentMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<TournamentSettingsEntity>(entities, tournamentMetaDto);
  }
}

export class TournamentGamesRepoisitory extends AbstractRepository<TournamentGames>(
  TournamentGames,
) {
  protected readonly logger = new Logger(TournamentGames.name);
}

export class TournamentCompetitiveDutyFormatRepoisitory extends AbstractRepository<TournamentCompetitiveDutyFormat>(
  TournamentCompetitiveDutyFormat,
) {
  protected readonly logger = new Logger(TournamentCompetitiveDutyFormat.name);
}

export class TournamentRegularGamesGroupRepoisitory extends AbstractRepository<TournamentRegularGamesGroup>(
  TournamentRegularGamesGroup,
) {
  protected readonly logger = new Logger(TournamentRegularGamesGroup.name);
}

export class TournamentRegularGamesPlayoffRepoisitory extends AbstractRepository<TournamentRegularGamesPlayoff>(
  TournamentRegularGamesPlayoff,
) {
  protected readonly logger = new Logger(TournamentRegularGamesPlayoff.name);
}

export class TournamentServerRegionRepoisitory extends AbstractRepository<TournamentServerRegion>(
  TournamentServerRegion,
) {
  protected readonly logger = new Logger(TournamentServerRegion.name);
}

export class TournamentBracketFormatGroupRepoisitory extends AbstractRepository<TournamentBracketFormatGroup>(
  TournamentBracketFormatGroup,
) {
  protected readonly logger = new Logger(TournamentBracketFormatGroup.name);
}

export class TournamentBracketFormatPlayOffRepoisitory extends AbstractRepository<TournamentBracketFormatPlayOff>(
  TournamentBracketFormatPlayOff,
) {
  protected readonly logger = new Logger(TournamentBracketFormatPlayOff.name);
}

export enum ControllerInstanceRepository {
  game = 'TournamentGamesRepoisitory',
  server = 'TournamentServerRegionRepoisitory',
  competitive_duty = 'TournamentCompetitiveDutyFormatRepoisitory',
  regular_game_group = 'TournamentRegularGamesGroupRepoisitory',
  regular_game_playoff = 'TournamentRegularGamesPlayoffRepoisitory',
  bracket_group = 'TournamentBracketFormatGroupRepoisitory',
  bracket_playoff = 'TournamentBracketFormatPlayOffRepoisitory',
}
