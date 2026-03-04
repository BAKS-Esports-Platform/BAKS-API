import { MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import * as moment from 'moment';
import { catchError, lastValueFrom, of, tap } from 'rxjs';
import {
  ApproveJoining,
  TourJoiningTeam,
} from '../dto/join-tournament-team.dto';
import { PartPaginationDto } from '../dto/pagination-participants.dto';
import { ParticipantEntity } from '../entities/participant.entity';
import { TournamentsEntity } from '../entities/tournament.entity';
import { ParticipantRepository } from '../repository/participants.repository';

@Injectable()
export class ParticipantService {
  constructor(
    private readonly partRepo: ParticipantRepository,
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly userClient: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
  ) {}

  async invitionPlayer(slug: string, approveJoin: ApproveJoining) {
    if (approveJoin.confirmed === true) {
      await this.removePart(
        slug,
        approveJoin.author.id,
        approveJoin.participant_id,
      );
      return await this.partRepo.update(
        { id: approveJoin.participant_id },
        { confirmed: true },
      );
    } else {
      return this.partRepo.remove({ id: approveJoin.participant_id });
    }
  }

  async deleteTeamTour(team: string, tournaments: number[]) {
    const enterance = await this.partRepo.teamTourEnterance(team, tournaments);
    if (enterance.length < 1) {
      return {
        status: false,
      };
    }
    for (const ent of enterance) {
      await this.partRepo.remove({ id: ent.id });
    }
    return {
      status: true,
    };
  }

  async removePart(slug: string, player: number, id?: number) {
    const enterance = await this.partRepo.memberEnterance(slug, player, id);
    for (const ent of enterance) {
      await this.partRepo.remove({ id: ent.id });
    }
  }

  async createSoloParticipant(
    authorId: number,
    joinedTournament: TournamentsEntity,
  ): Promise<ParticipantEntity> {
    const creationDate = new Date();
    return await this.partRepo.create({
      created_at: moment(creationDate).toISOString(),
      confirmed_at: moment(creationDate).toISOString(),
      player: authorId,
      team: null,
      confirmed: true,
      tournament: joinedTournament,
    });
  }

  async createTeamParticipants(
    joinTour: TourJoiningTeam,
    joinedTournament: TournamentsEntity,
  ): Promise<ParticipantEntity[]> {
    const creationDate = new Date();
    const data_part: ParticipantEntity[] = [];
    for (const playerId of joinTour.roster) {
      const isAuthor = playerId === joinTour.author.id;
      const confirmed = isAuthor;
      const confirmed_at = isAuthor ? moment(creationDate).toISOString() : null;
      const participant = await this.partRepo.create({
        created_at: moment(creationDate).toISOString(),
        confirmed_at: confirmed_at,
        player: playerId,
        team: joinTour.slug,
        confirmed: confirmed,
        tournament: joinedTournament,
      });
      data_part.push(participant);
    }
    return data_part;
  }

  async findAllPart(query: PartPaginationDto) {
    const ent_req = await this.partRepo.findAllMembers(query);
    if (ent_req.data.length === 0) {
      return ent_req;
    }
    const playerIds = [...new Set(ent_req.data.map((item) => item.player))];
    const userData = await this.userRpcRequest('take_users_info', {
      user: playerIds,
      fields: ['nickname', 'avatar', 'header', 'slug'],
      relations: ['setting'],
      rpc: true,
    });
    const teamSlugs = [
      ...new Set(
        ent_req.data.map((item) => item.team).filter((team) => team !== null),
      ),
    ];

    const teamsData = await this.teamRpcRequest('take_teams_info', {
      teams: teamSlugs,
      fields: ['name', 'slug', 'region', 'avatar', 'header'],
      rpc: true,
    });

    const userDataMap = new Map(userData.map((user) => [user.id, user]));
    const teamsDataMap = new Map(
      (teamsData || []).map((team) => [team.slug, team]),
    );
    const updatedParticipantData = ent_req.data.map((participant) => ({
      ...participant,
      player: userDataMap.get(participant.player),
      team: teamsDataMap.get(participant.team),
    }));
    return { data: updatedParticipantData, meta: ent_req.meta };
  }

  async userRpcRequest(request: string, send_object: object) {
    const rpc_req = this.userClient.send(request, send_object).pipe(
      tap((data: any) => {
        return data;
      }),
      catchError(() => {
        return of(null);
      }),
    );
    return await lastValueFrom(rpc_req);
  }

  private async teamRpcRequest(request: string, send_object: object) {
    const rpc_req = this.teamClient.send(request, send_object).pipe(
      tap((data: any) => {
        return data;
      }),
      catchError(() => {
        return of(null);
      }),
    );
    return await lastValueFrom(rpc_req);
  }
}
