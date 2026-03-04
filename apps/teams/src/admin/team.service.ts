// import { TOURNAMENT_SERVICE, UserEntity } from '@app/common';
// import { slug } from '@app/common/utils/slugify.utils';
// import { BadRequestException, Inject, Injectable } from '@nestjs/common';
// import * as moment from 'moment';
// import { I18nContext, I18nService } from 'nestjs-i18n';
// import { CreateTeamDto } from './dto/create-team.dto';
// import { RabitMQupdate, TeamOper } from './dto/rabitmq.dto';
// import { TeamsPaginationDto } from './dto/team-pagination.dto';
// import { UpdateTeamDto } from './dto/update-team.dto';
// import { TeamRoleEnum } from './entities/members.entity';
// import { TeamEntity } from './entities/team.entity';
// import { MembersRepo } from './repository/members.repository';
// import { TeamRepo } from './repository/team.repository';
// import { MembersService } from './members.service';
// import { TakeTeamsDto } from './dto/take-teams-data.dto';
// import { PaginationDto } from '@app/common/contracts/pagination';
// import { ClientProxy } from '@nestjs/microservices';
// import { catchError, lastValueFrom, of, tap } from 'rxjs';
// import { DeleteTeamTourDto } from './dto/delete-team-tours.dto';

// @Injectable()
// export class TeamService {
//   constructor(
//     @Inject(TOURNAMENT_SERVICE) private readonly tourClient: ClientProxy,
//     private readonly teamRepository: TeamRepo,
//     private readonly membersService: MembersService,
//     private readonly membersRepo: MembersRepo,
//     private readonly i18nService: I18nService,
//   ) {}

//   async dublicate(name: string): Promise<boolean> {
//     const dublicate = await this.teamRepository.findOne({ name: name }, true);
//     if (dublicate) {
//       throw new BadRequestException(
//         this.i18nService.t('errors.DUBLICATE', {
//           lang: I18nContext.current().lang,
//           args: { object_tran: 'errors.TEAM_NAME', dublicate: dublicate.name },
//         }),
//       );
//     }
//     return true;
//   }

//   async create(createTeam: CreateTeamDto): Promise<TeamEntity> {
//     const creation_date = new Date();
//     await this.dublicate(createTeam.name);
//     const team_slug = await slug<TeamEntity>(
//       createTeam.name,
//       this.teamRepository.repository,
//     );
//     const team = await this.teamRepository.create({
//       ...createTeam,
//       slug: team_slug,
//       avatar: null,
//       header: null,
//       edited_at: moment(creation_date).toISOString(),
//       players: null,
//     });
//     await this.membersRepo.create({
//       user_id: createTeam.author.id,
//       role: TeamRoleEnum.leader,
//       confirmed: true,
//       team: team,
//     });
//     return await this.teamRepository.findOneJoin({ id: team.id });
//   }

//   async findOneRabit(sluger: string, user: UserEntity, exclude = true) {
//     return await this.teamRepository.findOneJoin(
//       { slug: sluger },
//       user.id,
//       exclude,
//     );
//   }

//   async findOne(sluger: string, user: UserEntity, exclude = true) {
//     const team = await this.teamRepository.findOneJoin(
//       { slug: sluger },
//       user.id,
//       exclude,
//     );
//     const uniqueUserIds = Array.from(
//       new Set(team.players.map((player) => player.user_id)),
//     );
//     const userData = await this.membersService.userRpcRequest(
//       'take_users_info',
//       {
//         user: uniqueUserIds,
//         fields: ['nickname', 'avatar'],
//         rpc: true,
//       },
//     );
//     const userDataMap = new Map(userData.map((user) => [user.id, user]));
//     const updatedPlayers = team.players.map((player) => ({
//       ...player,
//       user_id: userDataMap.get(player.user_id),
//     }));

//     return {
//       ...team,
//       players: updatedPlayers,
//     };
//   }

//   async findAll(query: TeamsPaginationDto, user?: UserEntity, include = false) {
//     return await this.teamRepository.findAllTeams(query, user?.id, include);
//   }

//   async findUserTeams(u_slug: string, query: TeamsPaginationDto) {
//     const userData: UserEntity = await this.membersService.userRpcRequest(
//       'take_user_by_slug',
//       {
//         user_slug: u_slug,
//         rpc: true,
//       },
//     );
//     if (!userData) {
//       throw new BadRequestException(
//         this.i18nService.t('errors.BAD_REQUEST_DEF', {
//           lang: I18nContext.current().lang,
//         }),
//       );
//     }
//     return await this.teamRepository.findAllTeams(query, userData.id);
//   }

//   async findAllTour(slug: string, query: PaginationDto) {
//     const tournaments = await this.tourRpcRequest('take_team_tournaments', {
//       query: query,
//       team: slug,
//       rpc: true,
//     });
//     const updatedTournaments = await Promise.all(
//       tournaments.data.map(async (tournament) => {
//         const uniqueUserIds: number[] = Array.from(
//           new Set<number>(
//             tournament.participant.map((participant) => participant.player),
//           ),
//         );
//         const userData = await this.membersService.userRpcRequest(
//           'take_users_info',
//           {
//             user: uniqueUserIds,
//             fields: ['nickname', 'avatar'],
//             rpc: true,
//           },
//         );
//         const userDataMap = new Map(userData.map((user) => [user.id, user]));
//         const updatedParticipants = tournament.participant.map(
//           (participant) => ({
//             ...participant,
//             player: userDataMap.get(participant.player),
//           }),
//         );

//         return {
//           ...tournament,
//           participant: updatedParticipants,
//         };
//       }),
//     );

//     return {
//       data: updatedTournaments,
//       meta: tournaments.meta,
//     };
//   }

//   async deleteTeamTours(slug: string, body: DeleteTeamTourDto) {
//     return await this.tourRpcRequest('delete_team_tournament', {
//       tournaments: body.tour_ids,
//       team: slug,
//       rpc: true,
//     });
//   }

//   async updateTeam(
//     sluger: string,
//     updateTeamDto: UpdateTeamDto,
//   ): Promise<TeamEntity> {
//     const team = await this.teamRepository.findOneJoin({ slug: sluger });
//     if (updateTeamDto.name && team.name != updateTeamDto.name) {
//       await this.dublicate(updateTeamDto.name);
//     }
//     return await this.teamRepository.update(
//       { id: team.id },
//       { ...updateTeamDto },
//     );
//   }

//   async updateImage(image_info: RabitMQupdate) {
//     const date = new Date();
//     switch (image_info.type) {
//       case TeamOper.team_avatar:
//         return await this.teamRepository.update(
//           { slug: image_info.slug },
//           {
//             avatar: image_info.file,
//             edited_at: moment(date).toISOString(),
//           },
//         );
//       case TeamOper.team_header:
//         return await this.teamRepository.update(
//           { slug: image_info.slug },
//           {
//             header: image_info.file,
//             edited_at: moment(date).toISOString(),
//           },
//         );
//       default:
//         throw new BadRequestException(
//           this.i18nService.t('errors.BAD_REQUEST_DEF', {
//             lang: I18nContext.current().lang,
//           }),
//         );
//     }
//   }

//   async tourRpcRequest(request: string, send_object: object) {
//     const rpc_req = this.tourClient.send(request, send_object).pipe(
//       tap((data: any) => {
//         return data;
//       }),
//       catchError(() => {
//         return of(null);
//       }),
//     );
//     return await lastValueFrom(rpc_req);
//   }

//   async getManyUserInfo(takeTeams: TakeTeamsDto) {
//     return await this.teamRepository.findTeamsInfo(takeTeams);
//   }

//   async deleteTeam(slug: string) {
//     return await this.teamRepository.remove({ slug: slug });
//   }
// }
