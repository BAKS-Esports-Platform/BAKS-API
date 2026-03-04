import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  mixin,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { TeamRoleEnum } from '../entities/members.entity';
import { TeamRepo } from '../repository/team.repository';

export enum TeamCheck {
  all = 'all',
  manage = 'manage',
  invited = 'invited',
  participant = 'participant',
  leader = 'leader',
}

export const TeamGuard = (type: TeamCheck = TeamCheck.all) => {
  class TeamGuardMixin implements CanActivate {
    @Inject()
    public readonly teamRepo: TeamRepo;
    @Inject()
    public readonly i18nService: I18nService;
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      try {
        if ((!request?.params.slug && !request?.body?.slug) || !request?.user) {
          throw new ForbiddenException(
            this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
              lang: I18nContext.current().lang,
            }),
          );
        }
        const team_slug = request?.params.slug ?? request?.body.slug;
        let check_permission = false;
        switch (type) {
          case TeamCheck.all:
            check_permission = await this.teamRepo.teamMemberCheck(
              +request.user.id,
              team_slug,
            );
            break;
          case TeamCheck.leader:
            check_permission = await this.teamRepo.teamMemberCheck(
              +request.user.id,
              team_slug,
              [TeamRoleEnum.leader],
              true,
            );
            break;
          case TeamCheck.manage:
            check_permission = await this.teamRepo.teamMemberCheck(
              +request.user.id,
              team_slug,
              [TeamRoleEnum.leader, TeamRoleEnum.manager],
              true,
            );
            break;
          case TeamCheck.participant:
            check_permission = await this.teamRepo.teamMemberCheck(
              +request.user.id,
              team_slug,
              [
                TeamRoleEnum.coach,
                TeamRoleEnum.leader,
                TeamRoleEnum.player,
                TeamRoleEnum.bench,
                TeamRoleEnum.manager,
              ],
              true,
            );
            break;
          case TeamCheck.invited:
            check_permission = await this.teamRepo.teamMemberCheck(
              +request.user.id,
              team_slug,
              [],
              false,
            );
            break;
          default:
            throw new ForbiddenException(
              this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
                lang: I18nContext.current().lang,
              }),
            );
        }
        if (check_permission) {
          return true;
        }
        throw new ForbiddenException(
          this.i18nService.t('errors.GUARD_FORBIDDEN_DEF', {
            lang: I18nContext.current().lang,
          }),
        );
      } catch (e) {
        return false;
      }
    }
  }
  const guard = mixin(TeamGuardMixin);
  return guard;
};
