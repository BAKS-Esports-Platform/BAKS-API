import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { TournamentsRepository } from '../repository/tournament.repository';

@Injectable()
export class TimeJoinLimit implements CanActivate {
  constructor(
    private readonly tourRepo: TournamentsRepository,
    public readonly i18nService: I18nService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request.params.slug) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const check_member = await this.tourRepo.findOne({
      slug: request.params.slug,
    });
    return moment().isBefore(check_member.end_registration);
  }
}
