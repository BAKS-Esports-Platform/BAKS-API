import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  mixin,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { TourOperComp } from '../dto/rabitmq.dto';
import { OrgStatus } from '../entities/tournament-org.entity';
import { TournamentOrganizatorRepoisitory } from '../repository/tournament-org.repository';

export enum OrgCheckType {
  all = 'all',
  confirmed = OrgStatus.confirmed,
  blocked = 'blocked',
}

export const TourAdmGuard = (type: OrgCheckType = OrgCheckType.all) => {
  class TourAdmGuardMixin implements CanActivate {
    @Inject()
    public readonly tournamentOrganizator: TournamentOrganizatorRepoisitory;
    @Inject()
    public readonly i18nService: I18nService;

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();
      const params = req.params ?? {};
      const body = req.body ?? {};

      if ((!params.slug && !body.slug) || !req.user) {
        throw new ForbiddenException(
          this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
            lang: I18nContext.current().lang,
          }),
        );
      }

      const orgSlug = params.slug ?? body.slug;
      const tourParam = params.type ?? body.type;
      const isTournament =
        typeof tourParam === 'string' &&
        Object.values(TourOperComp).includes(tourParam as any);

      let hasAccess: boolean;
      switch (type) {
        case OrgCheckType.all:
          hasAccess = await this.tournamentOrganizator.adminOrg(
            +req.user.id,
            orgSlug,
            isTournament,
          );
          break;
        case OrgCheckType.confirmed:
          hasAccess = await this.tournamentOrganizator.adminOrg(
            +req.user.id,
            orgSlug,
            isTournament,
            [OrgStatus.confirmed],
          );
          break;
        case OrgCheckType.blocked:
          hasAccess = await this.tournamentOrganizator.adminOrg(
            +req.user.id,
            orgSlug,
            isTournament,
            [
              OrgStatus.blocked,
              OrgStatus.created,
              OrgStatus.pending,
              OrgStatus.suspended,
              OrgStatus.under_review,
            ],
          );
          break;
        default:
          throw new ForbiddenException(
            this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
              lang: I18nContext.current().lang,
            }),
          );
      }

      if (hasAccess) {
        return true;
      }
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  return mixin(TourAdmGuardMixin);
};
