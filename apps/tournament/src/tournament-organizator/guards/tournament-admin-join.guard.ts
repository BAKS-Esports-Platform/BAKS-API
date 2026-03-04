import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { TournamentOrganizatorRepoisitory } from '../repository/tournament-org.repository';

@Injectable()
export class JoinAdminGuard implements CanActivate {
  constructor(
    private readonly tourOrgRepo: TournamentOrganizatorRepoisitory,
    public readonly i18nService: I18nService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.user.id && !request?.params.slug) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const check_admin = await this.tourOrgRepo.adminOrg(
      +request.user.id,
      request.params.slug,
      false,
      null,
      false,
    );
    if (check_admin) {
      return true;
    }
    throw new ForbiddenException(
      this.i18nService.t('errors.GUARD_FORBIDDEN_DEF', {
        lang: I18nContext.current().lang,
      }),
    );
  }
}
