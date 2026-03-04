import { MicroApp } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as moment from 'moment';
import {
  ReportGuardEntity,
  ReportPriority,
  ReportResource,
} from './entities/report_guard.entity';
import { ReportGuardService } from './report_guard.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { extractEntities } from './@utils/extract-entities.utils';

@Injectable()
export class ReportScheduleService {
  constructor(
    @InjectQueue('ticket-processing') private readonly ticketProcesing: Queue,
    private readonly reportGuardService: ReportGuardService,
  ) {}
  protected readonly logger = new Logger(ReportGuardEntity.name);

  @Cron(CronExpression.EVERY_2ND_MONTH)
  async integrity_count() {
    const ticketResult = await this.reportGuardService.find_tickets(
      {
        priority: [ReportPriority.low, ReportPriority.medium],
        resource: [ReportResource.user, ReportResource.organizator],
        confirmed: [false],
        ticket: [
          {
            app: [
              MicroApp.competitive,
              MicroApp.casual_servers,
              MicroApp.profile,
              MicroApp.teams,
            ],
          },
        ],
        date: {
          dateTo: moment().subtract(2, 'month').toISOString(),
        },
      },
      { pagination: false },
    );
    const ticket_to_delete = extractEntities(ticketResult);
    return await this.reportGuardService.remove_many(ticket_to_delete);
  }

  @Cron('0 0 * * 2')
  async cron_count_integrity() {
    const tickets = await this.reportGuardService.find_tickets(
      {
        date: {
          dateFrom: moment().subtract(1, 'week').toISOString(),
        },
      },
      {
        pagination: false,
        properties: [
          'id',
          'priority',
          'confirmed',
          'user_id',
          'created_at',
          'ticket',
        ],
      },
    );
    return await this.ticketProcesing.add(tickets, {
      removeOnComplete: true,
    });
  }
}
