import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  AbstractTournamentCreateDto,
  TournamentSettingsCreateDto,
} from './dto/create-tournament-settings.dto';
import {
  TournamentsInstanceSettingsPagination,
  TournamentsInstanceSettingsParams,
  TournamentsSettingsId,
  TournamentsSettingsPagination,
} from './dto/pagination-tournament-setting.dto';
import {
  UpdateSettingDto,
  UpdateTournamentSettingsDto,
} from './dto/update-tournament-settings.dto';
import { ControllerInstanceRepository } from './repository/tournament-settings.repository';
import { TournamentBusinessService } from './tournament-business.service';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('tournament-setting')
export class TournamentBusinessController {
  reservationsService: any;
  constructor(
    private readonly tournamentBusinessService: TournamentBusinessService,
  ) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  async createInstance(
    @CurrentUser() user: UserEntity,
    @Body() tournamentSettingsCreateDto: TournamentSettingsCreateDto,
  ) {
    tournamentSettingsCreateDto.author = user;
    return this.tournamentBusinessService.createInstance(
      tournamentSettingsCreateDto,
    );
  }

  @Get()
  @UseGuards(JwtGuard)
  async getInstance(@Query() query: TournamentsSettingsPagination) {
    return this.tournamentBusinessService.getInstance(query);
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  async getInstanceRow(@Param() param: TournamentsSettingsId) {
    return this.tournamentBusinessService.getInstanceRow(+param.id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  async updateInstance(
    @CurrentUser() user: UserEntity,
    @Body() tournamentSettingsUpdateDto: UpdateSettingDto,
    @Param() param: TournamentsSettingsId,
  ) {
    tournamentSettingsUpdateDto.author = user;
    return this.tournamentBusinessService.updateInstance(
      tournamentSettingsUpdateDto,
      +param.id,
    );
  }

  @Delete(':id')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  removeSetting(@Param() param: TournamentsSettingsId) {
    return this.tournamentBusinessService.removeSetting(+param.id);
  }

  @Get('organizator/info')
  @UseGuards(JwtGuard)
  async getInstanceOrg(@Query() query: TournamentsSettingsPagination) {
    return this.tournamentBusinessService.getInstanceOrg(query);
  }

  @Post('instance/:setting')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  async createInstanceSetting(
    @CurrentUser() user: UserEntity,
    @Body() abstractTournamentCreateDto: AbstractTournamentCreateDto,
    @Param('setting') setting: string,
  ) {
    abstractTournamentCreateDto.author = user;
    const repository = ControllerInstanceRepository[setting];
    return this.tournamentBusinessService.createInstanceSetting(
      abstractTournamentCreateDto,
      repository,
    );
  }

  @Get('instance/:setting')
  @UseGuards(JwtGuard)
  async getInstanceSetting(
    @Param('setting') setting: string,
    @Query() query: TournamentsInstanceSettingsPagination,
  ) {
    const repository = ControllerInstanceRepository[setting];
    return this.tournamentBusinessService.getInstanceSetting(repository, query);
  }

  @Get('instance/:setting/:id')
  @UseGuards(JwtGuard)
  async getInstanceSettingRow(
    @Param() params: TournamentsInstanceSettingsParams,
  ) {
    return this.tournamentBusinessService.getInstanceSettingRow(params);
  }

  @Patch('instance/:setting/:id')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  updateInstanceSetting(
    @Param() params: TournamentsInstanceSettingsParams,
    @CurrentUser() user: UserEntity,
    @Body() updateTournamentSettingsDto: UpdateTournamentSettingsDto,
  ) {
    updateTournamentSettingsDto.author = user;
    return this.tournamentBusinessService.updateInstanceSetting(
      params,
      updateTournamentSettingsDto,
    );
  }

  @Delete('instance/:setting/:id')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.manage))
  removeInstanceSetting(@Param() params: TournamentsInstanceSettingsParams) {
    return this.tournamentBusinessService.removeInstanceSetting(params);
  }
}
