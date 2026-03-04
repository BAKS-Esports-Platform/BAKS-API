import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { MembersRepo } from '../repository/members.repository';

@Injectable()
export class TeamLimit implements CanActivate {
  constructor(
    public readonly membersRepo: MembersRepo,
    public readonly i18nService: I18nService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.user) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const check_member = await this.membersRepo.userEnterance(request.user.id);
    const limit_max = 99;
    if (check_member <= limit_max) {
      return true;
    }
    throw new ForbiddenException(
      this.i18nService.t('errors.GUARD_FORBIDDEN_TEAM_LIMIT', {
        args: {
          max: limit_max,
        },
        lang: I18nContext.current().lang,
      }),
    );
  }
}
