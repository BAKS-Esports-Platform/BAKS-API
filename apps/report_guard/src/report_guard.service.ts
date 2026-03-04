import { PaginationDto } from '@app/common/contracts/pagination';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { calculateUserIntegrity } from './@calculation/report-integrity.calculation';
import { RpcReportService } from './@rpc/rpc.service';
import { extractEntities } from './@utils/extract-entities.utils';
import { mapCreateTicket, mapperTicket } from './@utils/report-guard.mapper';
import { determineReportPriority } from './@utils/report-guard.priority';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { DeleteTicketsDto } from './dto/delete-ticket.dto';
import { FindTicketsDto } from './dto/find-tickets.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import {
  ReportGuardEntity,
  ReportPriority,
  ReportResource,
} from './entities/report_guard.entity';
import { QueryOptions } from './interfaces/search-tickets.intrface';
import { ReportGuardRepository } from './repository/report_guard.repository';
import { BugReportTicketDto } from './dto/bug-report-ticket.dto';
import { ReportReason } from './interfaces/ticket.interface';
import { MicroApp } from '@app/common';

@Injectable()
export class ReportGuardService {
  constructor(
    public readonly reportGuardRepository: ReportGuardRepository,
    private readonly rpcReportService: RpcReportService,
    private readonly i18nService: I18nService,
  ) {}
  protected readonly logger = new Logger(ReportGuardEntity.name);

  async create_manual(createTicketDto: CreateTicketDto) {
    const reports = await this.reportGuardRepository.getReportCount(
      createTicketDto.user_id,
    );
    return await this.reportGuardRepository.create(
      mapCreateTicket(createTicketDto, {
        resource: ReportResource.user,
        priority: determineReportPriority(reports),
      }),
    );
  }

  async create_bug_report(bugReportTicketDto: BugReportTicketDto) {
    return await this.reportGuardRepository.create({
      user_id: bugReportTicketDto.author.id,
      priority: ReportPriority.medium,
      resource: ReportResource.bug_report,
      confirmed: false,
      ticket: {
        reason: ReportReason.bug_report,
        app: MicroApp.site_general,
        note: bugReportTicketDto.note,
      },
      created_at: new Date(),
    });
  }

  async find_tickets(
    findTicketsDto?: Partial<FindTicketsDto>,
    options?: QueryOptions,
  ) {
    return await this.reportGuardRepository.findAllTickets(
      findTicketsDto,
      options,
    );
  }

  async find_all(query: PaginationDto, findTicketDto: Partial<FindTicketsDto>) {
    return await this.reportGuardRepository.findAllTickets(findTicketDto, {
      pagination: true,
      paginationOptions: query,
    });
  }

  async count_pointReported(tickets: Partial<ReportGuardEntity[]>) {
    const usersIntegrity = calculateUserIntegrity(tickets);
    const result = usersIntegrity.reduce<
      { user: number; addIntegrity: number }[]
    >((acc, user) => {
      if (user.integrityPoints !== 0) {
        acc.push({ user: user.user_id, addIntegrity: user.integrityPoints });
      }
      return acc;
    }, []);

    if (result.length > 0) {
      await this.rpcReportService.emitEvent(
        'rating',
        'update_integrity',
        result,
      );
      console.log(
        `Event emitted for updating integrity with ${result.length} entries`,
      );
    } else {
      console.log('No integrity updates to emit');
    }
  }

  async update_ticket(id: number, updateTicketDto: UpdateTicketDto) {
    const ticket = mapperTicket(updateTicketDto);
    console.log(id);
    return await this.reportGuardRepository.update(
      { id: id },
      { ...updateTicketDto, ticket: ticket },
    );
  }

  async delete_tickets(deleteTicketDto: DeleteTicketsDto) {
    const tickets = await this.find_tickets(
      {
        id: deleteTicketDto.tickets,
      },
      {
        pagination: false,
        properties: ['id'],
      },
    );
    const ticket_to_delete = extractEntities(tickets);
    if (ticket_to_delete.length === 0) {
      throw new NotFoundException(
        this.i18nService.t('errors.OPERATION', {
          args: {
            operation: 'errors.TICKET_DELETE',
          },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return this.remove_many(ticket_to_delete);
  }

  async remove_many(tickets_to_delete: Partial<ReportGuardEntity[]>) {
    const result =
      await this.reportGuardRepository.repository.remove(tickets_to_delete);
    this.logger.log(`Deleted ${result.length} tickets from the database.`);
  }
  catch(error) {
    this.logger.error('Error while deleting tickets', error.stack);
  }
}
