import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { ReportGuardEntity } from '../entities/report_guard.entity';
import { GuardTicket } from '../interfaces/ticket-blocker.interface';
import ticket_limits from '../@const/default.const';
import { FindTicketsDto } from '../dto/find-tickets.dto';
import { EntityMetadata, SelectQueryBuilder } from 'typeorm';
import { applyTicketFilter } from './@utils/ticket.search';
import { applyDateFilter } from './@utils/calendar.search';
import {
  DataDto,
  DataMetaDto,
  PaginationDto,
} from '@app/common/contracts/pagination';
import { QueryOptions } from '../interfaces/search-tickets.intrface';

@Injectable()
export class ReportGuardRepository extends AbstractRepository<ReportGuardEntity>(
  ReportGuardEntity,
) {
  constructor(private readonly i18nService: I18nService) {
    super();
  }
  protected readonly logger = new Logger(ReportGuardEntity.name);

  async countUserTickets(
    user_id: number,
    author: number,
  ): Promise<GuardTicket> {
    return await this.repository
      .createQueryBuilder('report')
      .select([
        `COUNT(CASE WHEN report.user_id = :user 
          AND report.created_at >= :limit_one 
          AND report.ticket @> :ticket THEN 1 END) :: int AS tickets_one`,
        `COUNT(CASE WHEN report.ticket @> :ticket 
          AND report.created_at >= :limit_all THEN 1 END) :: int AS tickets_all`,
      ])
      .setParameters({
        user: user_id,
        ticket: { user_id: author },
        limit_one: ticket_limits.one_user.period,
        limit_all: ticket_limits.all_users.period,
      })
      .getRawOne();
  }

  async getReportCount(user_id: number): Promise<number> {
    return await this.repository
      .createQueryBuilder('report')
      .where('report.user_id = :user', { user: user_id })
      .andWhere('report.created_at >= :limit_all', {
        limit_all: ticket_limits.all_users.period,
      })
      .getCount();
  }

  async findAllTickets(
    findTicketsDto?: Partial<FindTicketsDto>,
    options?: QueryOptions,
  ): Promise<DataDto<ReportGuardEntity> | ReportGuardEntity[]> {
    const query = this.repository.createQueryBuilder('report');
    const metadata: EntityMetadata = this.repository.metadata;

    // Apply DTO filters
    this.applyFilters(query, findTicketsDto, metadata);

    // Select specific properties if provided in options
    if (options?.properties && options.properties.length > 0) {
      const validProperties = options.properties.filter((prop) =>
        metadata.hasColumnWithPropertyPath(String(prop)),
      );
      if (validProperties.length > 0) {
        query.select(validProperties.map((prop) => `report.${String(prop)}`));
      }
    }

    // Apply pagination and filtering logic
    return this.applyPaginationAndFilter(
      query,
      options?.paginationOptions,
      options?.pagination || false,
    );
  }

  // Utility to apply filters from FindTicketsDto
  private applyFilters(
    query: SelectQueryBuilder<any>,
    findTicketsDto: Partial<FindTicketsDto>,
    metadata: EntityMetadata,
  ): void {
    const dtoEntries = Object.entries(findTicketsDto || {});
    const skipKeys = ['ticket', 'date'];

    for (const [key, value] of dtoEntries) {
      if (!value || (Array.isArray(value) && value.length === 0)) {
        continue;
      }

      if (!skipKeys.includes(key) && metadata.hasColumnWithPropertyPath(key)) {
        if (Array.isArray(value)) {
          query.andWhere(`report.${key} IN (:...${key})`, { [key]: value });
        } else {
          query.andWhere(`report.${key} = :${key}`, { [key]: value });
        }
      }

      if (key === 'ticket') {
        applyTicketFilter(query, value);
      }

      if (key === 'date') {
        applyDateFilter(query, {
          dateField: 'created_at',
          ...value,
        });
      }
    }
  }

  // Apply pagination and filters (supports both paginated and plain results)
  async applyPaginationAndFilter<TEntity>(
    query: SelectQueryBuilder<TEntity>,
    paginationOptions?: PaginationDto,
    usePagination: boolean = false,
  ): Promise<DataDto<TEntity> | TEntity[]> {
    // Apply filters if provided in pagination options
    if (paginationOptions?.filter) {
      for (const key in paginationOptions.filter) {
        if (paginationOptions.filter.hasOwnProperty(key)) {
          const queryKey = key.includes('.') ? key : `report.${key}`;
          query.andWhere(`${queryKey} = :${key}`, {
            [key]: paginationOptions.filter[key],
          });
        }
      }
    }

    if (usePagination) {
      // Apply pagination logic
      const { page = 1, order = 'ASC', take = 20 } = paginationOptions || {};
      const skip = (page - 1) * take;

      query.orderBy('report.id', order).skip(skip).take(take);

      const itemCount = await query.getCount();
      const entities = await query.getMany();

      const metaDto = new DataMetaDto({
        itemCount,
        dataOptionsDto: paginationOptions,
      });

      return new DataDto<TEntity>(entities, metaDto);
    } else {
      // Return plain array if pagination is not used
      return query.getMany();
    }
  }
}
