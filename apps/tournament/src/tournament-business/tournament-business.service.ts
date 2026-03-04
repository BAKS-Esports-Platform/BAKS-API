import { BadRequestException } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';
import * as moment from 'moment';
import { ParametrStatus } from './entities/tournament-settings.entity';
import {
  TournamentSettingsClass,
  TournamentSettingsCreateDto,
} from './dto/create-tournament-settings.dto';
import { validateOrReject } from 'class-validator';
import { TournamentBusinessCoreService } from './tournament-business-core.service';
import {
  UpdateSettingClass,
  UpdateSettingDto,
} from './dto/update-tournament-settings.dto';
import { TournamentsSettingsPagination } from './dto/pagination-tournament-setting.dto';

export class TournamentBusinessService extends TournamentBusinessCoreService {
  async validateMapInstance<
    Type extends TournamentSettingsClass | UpdateSettingClass,
  >(
    createInstanceDto: TournamentSettingsCreateDto | UpdateSettingDto,
    tournamentSetting: Type,
  ): Promise<Type> {
    const {
      game,
      duty,
      group_format,
      playoff_format,
      group_bracket,
      playoff_bracket,
    } = await this.fetchDependencies(createInstanceDto);

    tournamentSetting.author = createInstanceDto.author;
    tournamentSetting.admin_comment =
      createInstanceDto.admin_comment || tournamentSetting.admin_comment;
    tournamentSetting.description =
      createInstanceDto.description || tournamentSetting.description;
    tournamentSetting.name = createInstanceDto.name || tournamentSetting.name;
    tournamentSetting.max_participants =
      createInstanceDto.max_participants || tournamentSetting.max_participants;
    tournamentSetting.game = game || tournamentSetting.game;
    tournamentSetting.duty = duty || tournamentSetting.duty;
    tournamentSetting.group_format =
      group_format || tournamentSetting.group_format;
    tournamentSetting.playoff_format =
      playoff_format || tournamentSetting.playoff_format;
    tournamentSetting.group_bracket =
      group_bracket || tournamentSetting.group_bracket;
    tournamentSetting.playoff_bracket =
      playoff_bracket || tournamentSetting.playoff_bracket;
    tournamentSetting.regions = createInstanceDto.regions
      ? await this.fetchRegions(createInstanceDto.regions)
      : tournamentSetting.regions;

    try {
      await validateOrReject(tournamentSetting);
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('validation.VALIDFATE_OR_REJECT', {
          args: { error: e },
          lang: I18nContext.current().lang,
        }),
      );
    }

    return tournamentSetting;
  }

  private async fetchDependencies(
    createInstanceDto: TournamentSettingsCreateDto | UpdateSettingDto,
  ): Promise<{
    game?: any;
    duty?: any;
    group_format?: any;
    playoff_format?: any;
    group_bracket?: any;
    playoff_bracket?: any;
  }> {
    const [
      game,
      duty,
      group_format,
      playoff_format,
      group_bracket,
      playoff_bracket,
    ] = await Promise.all([
      createInstanceDto.game
        ? this.tournamentGamesRepoisitory.findOne({
            id: createInstanceDto.game,
          })
        : Promise.resolve(undefined),
      createInstanceDto.duty
        ? this.tournamentCompetitiveDutyFormatRepoisitory.findOne({
            id: createInstanceDto.duty,
          })
        : Promise.resolve(undefined),
      createInstanceDto.group_format
        ? this.tournamentRegularGamesGroupRepoisitory.findOne({
            id: createInstanceDto.group_format,
          })
        : Promise.resolve(undefined),
      createInstanceDto.playoff_format
        ? this.tournamentRegularGamesPlayoffRepoisitory.findOne({
            id: createInstanceDto.playoff_format,
          })
        : Promise.resolve(undefined),
      createInstanceDto.group_bracket
        ? this.tournamentBracketFormatGroupRepoisitory.findOne({
            id: createInstanceDto.group_bracket,
          })
        : Promise.resolve(undefined),
      createInstanceDto.playoff_bracket
        ? this.tournamentBracketFormatPlayOffRepoisitory.findOne({
            id: createInstanceDto.playoff_bracket,
          })
        : Promise.resolve(undefined),
    ]);

    return {
      game,
      duty,
      group_format,
      playoff_format,
      group_bracket,
      playoff_bracket,
    };
  }

  private async fetchRegions(regions: any[]): Promise<any[]> {
    const regionPromises = regions.map((region) =>
      this.tournamentServerRegionRepoisitory.findOne(
        { id: region },
        {
          skipError: true,
        },
      ),
    );
    return Promise.all(regionPromises);
  }

  async createInstance(createInstanceDto: TournamentSettingsCreateDto) {
    // await this.findDublicateInstanceSetting(
    //   this.tournamentSettingsRepoisitory,
    //   createInstanceDto.name,
    // );
    const tournamentSetting = new TournamentSettingsClass();
    const builderSetting = await this.validateMapInstance(
      createInstanceDto,
      tournamentSetting,
    );
    const creation_date = new Date();
    return await this.tournamentSettingsRepoisitory.create({
      ...builderSetting,
      created_at: moment(creation_date).toISOString(),
      status: ParametrStatus.unused,
      author: builderSetting.author.id,
    });
  }

  async updateInstance(updateInstanceDto: UpdateSettingDto, id: number) {
    const setting = await this.tournamentSettingsRepoisitory.findOne({
      id: id,
    });
    if (updateInstanceDto.name) {
      const exist_name = await this.tournamentSettingsRepoisitory.findOne(
        {
          name: updateInstanceDto.name,
        },
        {
          skipError: true,
        },
      );
      if (exist_name && exist_name.id != id) {
        throw new BadRequestException(
          this.i18nService.t('errors.DUBLICATE', {
            args: { dublicate: exist_name.name },
            lang: I18nContext.current().lang,
          }),
        );
      }
    }
    const tournamentSetting = new UpdateSettingClass();
    const builderSetting = await this.validateMapInstance(
      updateInstanceDto,
      tournamentSetting,
    );
    builderSetting.id = id;
    if (updateInstanceDto.status) {
      builderSetting.status = updateInstanceDto.status;
    }
    return await this.tournamentSettingsRepoisitory.safeUpdate(
      builderSetting,
      setting,
    );
  }

  async getInstance(query: TournamentsSettingsPagination) {
    return await this.tournamentSettingsRepoisitory.findAllInstance(query);
  }

  async getInstanceOrg(query: TournamentsSettingsPagination) {
    return await this.tournamentSettingsRepoisitory.findAllInstanceOrg(query);
  }

  async getInstanceRow(id: number) {
    return await this.tournamentSettingsRepoisitory.findOne(
      { id: id },
      {
        skipError: false,
        relations: [
          'game',
          'duty',
          'group_bracket',
          'group_format',
          'playoff_bracket',
          'playoff_format',
          'regions',
        ],
      },
    );
  }

  async removeSetting(id: number) {
    return await this.tournamentSettingsRepoisitory.remove({ id: id });
  }
}
