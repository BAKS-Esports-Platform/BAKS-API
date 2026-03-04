import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  mixin,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { AdminRole } from '../entities/tournament-org-admins.entity';
import { TournamentOrgAdmRepo } from '../repository/tournament-org-adm.repository';

export enum OrgRole {
  all = 'all',
  moderate = 'moderate',
  admin = 'admin',
  owner = 'owner',
}

export const OrgRoleGuard = (type: OrgRole = OrgRole.all) => {
  class OrgRoleGuardMixin implements CanActivate {
    @Inject()
    public readonly tourOrgAdmRepo: TournamentOrgAdmRepo;
    @Inject()
    public readonly i18nService: I18nService;
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      if (!request?.params.slug || !request?.user) {
        throw new ForbiddenException(
          this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      const tournament = request.params.slug;
      switch (type) {
        case OrgRole.admin:
          return await this.tourOrgAdmRepo.isPermOrg(
            +request.user.id,
            tournament,
            [AdminRole.admin, AdminRole.owner],
          );
        case OrgRole.owner:
          return await this.tourOrgAdmRepo.isPermOrg(
            +request.user.id,
            tournament,
            [AdminRole.owner],
          );
        default:
          throw new ForbiddenException(
            this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
              lang: I18nContext.current().lang,
            }),
          );
      }
    }
  }
  const guard = mixin(OrgRoleGuardMixin);
  return guard;
};
