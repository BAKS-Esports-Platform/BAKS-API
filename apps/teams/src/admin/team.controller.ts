// import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
// import {
//   Body,
//   Controller,
//   Delete,
//   Get,
//   Param,
//   Patch,
//   Post,
//   Put,
//   Query,
//   UseGuards,
// } from '@nestjs/common';

// import { PaginationDto } from '@app/common/contracts/pagination';
// import { UserExistGuard } from '@app/common/guards/user-exist.guard';
// import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
// import { AcceptTeamDto } from './dto/accept-to-team.dto';
// import { AddToTeamDto, FindTeam } from './dto/add-to-team.dto';
// import { CreateTeamDto } from './dto/create-team.dto';
// import { DeleteTeamTourDto } from './dto/delete-team-tours.dto';
// import { RabitGuardDto, RabitMQupdate } from './dto/rabitmq.dto';
// import { TakeTeamsDto } from './dto/take-teams-data.dto';
// import { TeamsPaginationDto } from './dto/team-pagination.dto';
// import { TeamManage, UpdateTeamDto, manageOp } from './dto/update-team.dto';
// import { TeamLimit } from './guards/team-limit.guard';
// import { TeamCheck, TeamGuard } from './guards/team-permision.guard';
// import { MembersService } from './members.service';
// import { TeamService } from './team.service';

// @Controller('team')
// export class TeamController {
//   constructor(
//     private readonly teamService: TeamService,
//     private readonly membersService: MembersService,
//   ) {}

//   @Post()
//   @UseGuards(JwtGuard, TeamLimit)
//   async create(
//     @Body() createTeam: CreateTeamDto,
//     @CurrentUser() user: UserEntity,
//   ) {
//     createTeam.author = user;
//     return await this.teamService.create(createTeam);
//   }

//   @Get('catalog')
//   async findAll(@Query() query: TeamsPaginationDto) {
//     return await this.teamService.findAll(query);
//   }

//   @Get('catalog/:slug')
//   @UseGuards(JwtGuard)
//   async findOne(@Param('slug') slug: string, @CurrentUser() user?: UserEntity) {
//     return await this.teamService.findOne(slug, user);
//   }

//   @Get('users/:u_slug')
//   async findUserTeams(
//     @Param('u_slug') slug: string,
//     @Query() query: TeamsPaginationDto,
//   ) {
//     return await this.teamService.findUserTeams(slug, query);
//   }

//   @Get('catalog/:slug/tournaments')
//   @UseGuards(JwtGuard)
//   async findAllTour(
//     @Param('slug') slug: string,
//     @Query() query: PaginationDto,
//   ) {
//     return await this.teamService.findAllTour(slug, query);
//   }

//   @Delete('catalog/:slug/tournaments')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.manage))
//   async deleteOneTour(
//     @Param('slug') slug: string,
//     @Body() body: DeleteTeamTourDto,
//   ) {
//     return await this.teamService.deleteTeamTours(slug, body);
//   }

//   @Put('catalog/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.invited), TeamLimit)
//   async invitation(
//     @Param('slug') slug: string,
//     @Body() confirm: AcceptTeamDto,
//     @CurrentUser() user: UserEntity,
//   ) {
//     const finder: FindTeam = { user_id: user.id, slug: slug };
//     return await this.membersService.invitionPlayer(finder, confirm);
//   }

//   @Delete('catalog/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.participant))
//   async leave(@Param('slug') slug: string, @CurrentUser() user: UserEntity) {
//     const member: TeamManage = {
//       user_id: user.id,
//       operation: manageOp.kick,
//       author: user,
//     };
//     return await this.membersService.managePlayers(slug, member);
//   }

//   @Get('personal')
//   @UseGuards(JwtGuard)
//   async findAllPers(
//     @Query() query: TeamsPaginationDto,
//     @CurrentUser() user: UserEntity,
//   ) {
//     return await this.teamService.findAll(query, user, true);
//   }

//   @Get('personal/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.all))
//   async findOnePers(
//     @Param('slug') slug: string,
//     @CurrentUser() user?: UserEntity,
//   ) {
//     return await this.teamService.findOne(slug, user, false);
//   }

//   @Post('manage/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.manage), UserExistGuard)
//   async invite(
//     @Param('slug') slug: string,
//     @Body() addToTeamDto: AddToTeamDto,
//   ) {
//     return await this.membersService.invitePlayer(slug, addToTeamDto);
//   }

//   @Patch('manage/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.manage))
//   async update(
//     @Param('slug') slug: string,
//     @Body() updateTeamDto: UpdateTeamDto,
//   ) {
//     return await this.teamService.updateTeam(slug, updateTeamDto);
//   }

//   @Delete('manage/:slug')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.leader))
//   async delete(@Param('slug') slug: string) {
//     return await this.teamService.deleteTeam(slug);
//   }

//   @Patch('manage/:slug/players')
//   @UseGuards(JwtGuard, TeamGuard(TeamCheck.manage))
//   async managePlayer(
//     @Param('slug') slug: string,
//     @Body() teamManage: TeamManage,
//     @CurrentUser() user: UserEntity,
//   ) {
//     teamManage.author = user;
//     return await this.membersService.managePlayers(slug, teamManage);
//   }

//   @UseGuards(TeamGuard(TeamCheck.manage))
//   @MessagePattern('check_user_team')
//   async checkTournamentAdmin(@Payload() rabitSend: RabitGuardDto) {
//     return rabitSend;
//   }

//   @EventPattern('update_image_team')
//   async update_image(@Payload() image_info: RabitMQupdate) {
//     return await this.teamService.updateImage(image_info);
//   }

//   @UseGuards(TeamGuard(TeamCheck.manage))
//   @MessagePattern('take_team_players')
//   async giveRoster(@Payload() rabitSend: RabitGuardDto) {
//     return await this.teamService.findOneRabit(
//       rabitSend.params.slug,
//       rabitSend.user,
//       false,
//     );
//   }

//   @MessagePattern('take_teams_info')
//   async users_data(@Payload() takeUsers: TakeTeamsDto) {
//     return await this.teamService.getManyUserInfo(takeUsers);
//   }
// }
