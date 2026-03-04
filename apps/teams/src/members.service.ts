import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { TeamRepo } from './repository/team.repository';
import { TeamEntity } from './entities/team.entity';
import { MembersRepo } from './repository/members.repository';
import { TeamPlayerEntity, TeamRoleEnum } from './entities/members.entity';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { AddToTeamDto, FindTeam } from './dto/add-to-team.dto';
import {
  DutyEnum,
  MaxPlayersDuty,
  getDutyNumber,
} from '../@utils/interfaces/duty.interface';
import { AcceptTeamDto } from './dto/accept-to-team.dto';
import { TeamManage, manageOp } from './dto/update-team.dto';
import { MicroservicesBootstrap } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, tap } from 'rxjs';

@Injectable()
export class MembersService {
  constructor(
    private readonly teamRepo: TeamRepo,
    private readonly membersRepo: MembersRepo,
    private readonly i18nService: I18nService,
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly userClient: ClientProxy,
  ) {}

  async invitePlayer(
    slug: string,
    invToTeam: AddToTeamDto,
  ): Promise<TeamPlayerEntity> {
    const team = await this.teamRepo.findOneJoin(
      { slug: slug },
      undefined,
      false,
    );
    const player = team.players.some(
      (player) => player.user_id === invToTeam.user_id,
    );
    if (player) {
      throw new BadRequestException(
        this.i18nService.t('errors.USER_EXIST', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    if (team.players.length >= MaxPlayersDuty(DutyEnum.default)) {
      throw new BadRequestException(
        this.i18nService.t('errors.MAX_PART', {
          lang: I18nContext.current().lang,
          args: { org: MaxPlayersDuty(DutyEnum.default) },
        }),
      );
    }
    const a_roster = this.countMembersRole(team, [
      TeamRoleEnum.leader,
      TeamRoleEnum.player,
    ]);
    if (
      a_roster >= getDutyNumber(DutyEnum.default) &&
      invToTeam.role === TeamRoleEnum.player
    ) {
      invToTeam.role = TeamRoleEnum.bench;
    }
    return await this.membersRepo.create({
      ...invToTeam,
      confirmed: false,
      team: team,
    });
  }

  countMembersRole(team: TeamEntity, roles: TeamRoleEnum[]): number {
    return team.players
      .map((player) => player.role)
      .filter((role) => roles.includes(role)).length;
  }

  async invitionPlayer(finder: FindTeam, form: AcceptTeamDto) {
    const member = await this.membersRepo.findOneJoin(finder);
    if (form.confirm === true) {
      return this.membersRepo.update({ id: member.id }, { confirmed: true });
    } else {
      return this.membersRepo.remove({ id: member.id });
    }
  }

  async managePlayers(slug: string, teamManage: TeamManage) {
    const member = await this.membersRepo.findOneJoin({
      user_id: teamManage.user_id,
      slug: slug,
    });
    if (member.role === TeamRoleEnum.leader) {
      throw new BadRequestException(
        this.i18nService.t('errors.LEADER_DENIED', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    switch (teamManage.operation) {
      case manageOp.kick:
        return await this.membersRepo.remove({ id: member.id });
      case manageOp.change_leader:
        const c_leader = await this.membersRepo.findOneJoin({
          user_id: teamManage.author.id,
          slug: slug,
        });
        if (c_leader.role !== TeamRoleEnum.leader || !member.confirmed) {
          throw new BadRequestException(
            this.i18nService.t('errors.USER_DENIED', {
              lang: I18nContext.current().lang,
            }),
          );
        }
        await this.membersRepo.update(
          { id: c_leader.id },
          { role: member.role },
        );
        return await this.membersRepo.update(
          { id: member.id },
          { role: TeamRoleEnum.leader },
        );
      case manageOp.change_role:
        if (teamManage.role) {
          return await this.membersRepo.update(
            { id: member.id },
            { role: teamManage.role },
          );
        }
        break;
      default:
        throw new BadRequestException(
          this.i18nService.t('errors.USER_DENIED', {
            lang: I18nContext.current().lang,
          }),
        );
    }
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
}
