import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import * as moment from 'moment';
import {
  ControllerInstanceRepository,
  TournamentBracketFormatGroupRepoisitory,
  TournamentBracketFormatPlayOffRepoisitory,
  TournamentCompetitiveDutyFormatRepoisitory,
  TournamentGamesRepoisitory,
  TournamentRegularGamesGroupRepoisitory,
  TournamentRegularGamesPlayoffRepoisitory,
  TournamentServerRegionRepoisitory,
  TournamentSettingsRepoisitory,
} from './repository/tournament-settings.repository';
import { ParametrStatus } from './entities/tournament-settings.entity';
import { AbstractTournamentCreateDto } from './dto/create-tournament-settings.dto';
import {
  TournamentsInstanceSettingsPagination,
  TournamentsInstanceSettingsParams,
} from './dto/pagination-tournament-setting.dto';
import { UpdateTournamentSettingsDto } from './dto/update-tournament-settings.dto';
import { IRepository } from '@app/common/database/abstract/interfaces';
@Injectable()
export class TournamentBusinessCoreService {
  constructor(
    public readonly tournamentGamesRepoisitory: TournamentGamesRepoisitory,
    public readonly tournamentServerRegionRepoisitory: TournamentServerRegionRepoisitory,
    public readonly tournamentCompetitiveDutyFormatRepoisitory: TournamentCompetitiveDutyFormatRepoisitory,
    public readonly tournamentRegularGamesGroupRepoisitory: TournamentRegularGamesGroupRepoisitory,
    public readonly tournamentRegularGamesPlayoffRepoisitory: TournamentRegularGamesPlayoffRepoisitory,
    public readonly tournamentBracketFormatGroupRepoisitory: TournamentBracketFormatGroupRepoisitory,
    public readonly tournamentBracketFormatPlayOffRepoisitory: TournamentBracketFormatPlayOffRepoisitory,
    public readonly tournamentSettingsRepoisitory: TournamentSettingsRepoisitory,
    public readonly i18nService: I18nService,
  ) {}

  private resolver(repo: string): IRepository<any> {
    const repositories = {
      TournamentGamesRepoisitory: this.tournamentGamesRepoisitory,
      TournamentServerRegionRepoisitory: this.tournamentServerRegionRepoisitory,
      TournamentCompetitiveDutyFormatRepoisitory:
        this.tournamentCompetitiveDutyFormatRepoisitory,
      TournamentRegularGamesGroupRepoisitory:
        this.tournamentRegularGamesGroupRepoisitory,
      TournamentRegularGamesPlayoffRepoisitory:
        this.tournamentRegularGamesPlayoffRepoisitory,
      TournamentBracketFormatGroupRepoisitory:
        this.tournamentBracketFormatGroupRepoisitory,
      TournamentBracketFormatPlayOffRepoisitory:
        this.tournamentBracketFormatPlayOffRepoisitory,
    };

    const repository = repositories[repo];
    if (!repository) {
      throw new BadRequestException(
        this.i18nService.t('errors.REPOSITORY_NOT_EXIST', {
          args: { repository: repo },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return repository;
  }

  async findDublicateInstanceSetting(
    repo: IRepository<any>,
    name: string,
    validate?: string,
  ) {
    const dublicate = await repo.findOne(
      {
        name: name,
      },
      {
        skipError: true,
      },
    );
    if (dublicate) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE', {
          args: { object_tran: 'errors.ABSTRACT_NAME_DTO', dublicate: name },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return dublicate;
  }

  async createInstanceSetting(
    createInstanceDto: AbstractTournamentCreateDto,
    repositoryInstance: string,
  ) {
    const repo = this.resolver(repositoryInstance);
    await this.findDublicateInstanceSetting(repo, createInstanceDto.name);
    const creation_date = new Date();
    return repo.create({
      ...createInstanceDto,
      created_at: moment(creation_date).toISOString(),
      status: ParametrStatus.unused,
      author: createInstanceDto.author.id,
      setting: null,
      bracket: null,
    });
  }

  async getInstanceSetting(
    repositoryInstance: string,
    query: TournamentsInstanceSettingsPagination,
  ) {
    const repo = this.resolver(repositoryInstance);
    if (query.status) {
      if (!query.filter) {
        query.filter = {};
      }
      query.filter.status = query.status;
    }
    return repo.findAll(query);
  }

  async getInstanceSettingRow(params: TournamentsInstanceSettingsParams) {
    const repo = this.resolver(ControllerInstanceRepository[params.setting]);
    return repo.findOne({ id: +params.id });
  }

  async updateInstanceSetting(
    params: TournamentsInstanceSettingsParams,
    updateTournamentSettingsDto: UpdateTournamentSettingsDto,
  ) {
    const repo = this.resolver(ControllerInstanceRepository[params.setting]);
    const creation_date = new Date();
    if (updateTournamentSettingsDto.name) {
      const exist_name = await repo.findOne(
        {
          name: updateTournamentSettingsDto.name,
        },
        {
          skipError: true,
        },
      );
      if (exist_name && exist_name.id != +params.id) {
        throw new BadRequestException(
          this.i18nService.t('errors.DUBLICATE', {
            args: { dublicate: exist_name.name },
            lang: I18nContext.current().lang,
          }),
        );
      }
    }
    return await repo.update(
      { id: +params.id },
      {
        ...updateTournamentSettingsDto,
        author: updateTournamentSettingsDto.author.id,
        created_at: moment(creation_date).toISOString(),
      },
    );
  }

  async removeInstanceSetting(params: TournamentsInstanceSettingsParams) {
    const repo = this.resolver(ControllerInstanceRepository[params.setting]);
    try {
      return await repo.remove({ id: +params.id });
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BLOCKED', {
          args: { reason: 'errors.REASON_used' },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
