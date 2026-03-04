import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { ReportGuardRepository } from '../repository/report_guard.repository';
import ticket_limits from '../@const/default.const';

@Injectable()
export class TicketLimit implements CanActivate {
  constructor(
    public readonly reportGuardRepository: ReportGuardRepository,
    public readonly i18nService: I18nService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.user || !request?.body.user_id) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const check_tickets = await this.reportGuardRepository.countUserTickets(
      request.body.user_id,
      request.user.id,
    );
    if (
      check_tickets.tickets_one <= ticket_limits.one_user.tickets &&
      check_tickets.tickets_all <= ticket_limits.all_users.tickets
    ) {
      return true;
    }
    throw new ForbiddenException(
      this.i18nService.t('errors.GUARD_FORBIDDEN_REPORT_LIMIT', {
        args: {
          max_one: ticket_limits.one_user.tickets,
          max_all: ticket_limits.all_users.tickets,
        },
        lang: I18nContext.current().lang,
      }),
    );
  }
}
