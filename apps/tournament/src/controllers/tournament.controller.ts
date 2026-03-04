import {
  Body,
  Controller,
  Post,
  UseGuards,
  Param,
  Delete,
  Get,
  Query,
  Put,
} from '@nestjs/common';
import { TournamentService } from '../services/tournament.service';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { CreateTournamentDto } from '../dto/create-tournament.dto';
import {
  OrgCheckType,
  TourAdmGuard,
} from '../tournament-organizator/guards/tournament-admin.guard';
import {
  TogsTourPag,
  TournamentCabinet,
  TournamentsOrgPagination,
} from '../dto/pagination-tournament.dto';
import { TournamentsCabinetOne } from '../tournament-business/dto/pagination-tournament-setting.dto';
import { TourJoinGuard } from '../guards/tournament-join.guard';
import {
  ApproveJoining,
  TourJoiningTeam,
} from '../dto/join-tournament-team.dto';
import { ParticipantService } from '../services/participants.service';
import { PartPaginationDto } from '../dto/pagination-participants.dto';
import {
  MemberStatus,
  TourMemberGuard,
} from '../guards/tournament-approve.guard';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  DelTourTeamRpcDto,
  GetTourTeamRpcDto,
} from '../dto/get-tournaments-team.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { plainToInstance } from 'class-transformer';
import { TimeJoinLimit } from '../guards/time-join-limit.guard';
import { TournamentGamesService } from '../services/tournamentGames.service';
import { TournamentStatus } from '../entities/tournament.entity';
import { TournamentChangeStatusDto } from '../dto/changeStatus-tournament.dto';
@Controller('tournaments')
export class TournamentController {
  constructor(
    private readonly tournamentService: TournamentService,
    private readonly participantService: ParticipantService,
    private readonly tournamentGamesService: TournamentGamesService,
  ) {}
  @Post('tour-cabinet/:slug')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async create(
    @Body() createTournamentDto: CreateTournamentDto,
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
  ) {
    createTournamentDto.organizator_slug = slug;
    createTournamentDto.author = user;
    return await this.tournamentService.create(createTournamentDto);
  }

  @Get('tour-cabinet/:slug')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async findAll(
    @Param('slug') slug: string,
    @Query() query: TournamentsOrgPagination,
  ) {
    return await this.tournamentService.findAll(query, slug);
  }

  @Get('tour-cabinet/:slug/:tour_slug')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async findOneOrgTour(@Param() slugs: TournamentsCabinetOne) {
    return await this.tournamentService.findOne(slugs.tour_slug, true);
  }

  @Get('catalog')
  async findAllTour(@Query() query: TournamentsOrgPagination) {
    return await this.tournamentService.findAll(query);
  }

  @Get('catalog-tags')
  async findAllTags(@Query() query: TogsTourPag) {
    return await this.tournamentService.findAllTags(query);
  }

  @Get('catalog/:slug')
  @UseGuards(JwtGuard)
  async findOneTour(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.tournamentService.findOne(slug, false, user);
  }

  @Put('catalog/:slug')
  @UseGuards(JwtGuard, TimeJoinLimit, TourMemberGuard(MemberStatus.all))
  async joinOneTour(
    @Param('slug') slug: string,
    @Body() approveJoin: ApproveJoining,
    @CurrentUser() user: UserEntity,
  ) {
    approveJoin.author = user;
    return await this.participantService.invitionPlayer(slug, approveJoin);
  }

  @Get('user/:u_slug')
  async findUserTour(
    @Param('u_slug') u_slug: string,
    @Query() query: TournamentsOrgPagination,
  ) {
    return await this.tournamentService.findUserTour(query, u_slug);
  }

  @Get('user-personal')
  @UseGuards(JwtGuard)
  async findUserPersTour(
    @CurrentUser() user: UserEntity,
    @Query() query: TournamentsOrgPagination,
  ) {
    return await this.tournamentService.findUserPersTour(query, user);
  }

  @Get('participants')
  @UseGuards(JwtGuard)
  async findOneTourPart(@Query() query: PartPaginationDto) {
    return await this.participantService.findAllPart(query);
  }

  @Delete('tour-cabinet/:slug/:tour_slug')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async delete(@Param() params: TournamentCabinet) {
    return await this.tournamentService.deleteTour(params);
  }

  @Post('catalog/:slug/join')
  @UseGuards(JwtGuard, TimeJoinLimit, TourJoinGuard)
  async joinTour(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
    @Body() joinTeam: TourJoiningTeam,
  ) {
    joinTeam.author = user;
    return await this.tournamentService.joinTour(slug, joinTeam);
  }

  @MessagePattern('take_team_tournaments')
  async takeTeamTour(@Payload() rabitSend: GetTourTeamRpcDto) {
    const _query = plainToInstance(PaginationDto, rabitSend.query);
    return await this.tournamentService.findTeamTour(rabitSend.team, _query);
  }

  @MessagePattern('take_tournament_full_info')
  async takeTourAllInformations(@Payload() { id }) {
    return this.tournamentGamesService.takeTournamentWithPlayers(id, null);
  }

  @MessagePattern('change_status_tournament')
  changeTournamentStatus(@Payload() data: TournamentChangeStatusDto) {
    return this.tournamentGamesService.changeTournamentStatus(data);
  }

  @MessagePattern('delete_team_tournament')
  async deleteTeamTour(@Payload() rabitSend: DelTourTeamRpcDto) {
    return await this.participantService.deleteTeamTour(
      rabitSend.team,
      rabitSend.tournaments,
    );
  }
}
