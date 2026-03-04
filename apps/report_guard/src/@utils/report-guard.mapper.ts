// report-guard.mapper.ts
import { CreateTicketDto } from '../dto/create-ticket.dto';
import { UpdateTicketDto } from '../dto/update-ticket.dto';
import {
  ReportGuardEntity,
  ReportPriority,
  ReportResource,
} from '../entities/report_guard.entity';
import { ReportTicket } from '../interfaces/ticket.interface';

/**
 * Options to be passed to IsNumber decorator.
 */
export interface TicketOptions {
  resource?: ReportResource;
  priority?: ReportPriority;
}

/**
 * Maps a CreateTicketDto to a ReportGuardEntity.
 * Handles optional fields by including them only if provided.
 *
 * @param dto - The DTO containing ticket data.
 * @param user - The UserEntity associated with the report.
 * @param status - The status to set for the report, defaults to 'low'.
 * @returns A new ReportGuardEntity instance.
 */
export function mapCreateTicket(
  dto: CreateTicketDto,
  options?: TicketOptions,
): ReportGuardEntity {
  const adminOrMalwareResources = [
    ReportResource.admin,
    ReportResource.malware,
  ];
  const reportTicket: ReportTicket = mapperTicket(dto);

  const reportGuardEntity = new ReportGuardEntity();
  reportGuardEntity.user_id = dto.user_id;
  reportGuardEntity.resource = options?.resource ?? ReportResource.user;
  reportGuardEntity.priority = options?.priority ?? ReportPriority.low;
  reportGuardEntity.ticket = reportTicket;
  reportGuardEntity.created_at = new Date();
  reportGuardEntity.confirmed = adminOrMalwareResources.includes(
    reportGuardEntity.resource,
  );

  return reportGuardEntity;
}

export function mapperTicket(
  dto: CreateTicketDto | UpdateTicketDto,
): ReportTicket {
  return {
    reason: dto.reason,
    app: dto.app,
    ...(dto.author !== null && { user_id: dto.author?.id }),
    ...(dto.slug !== null && { slug: dto.slug }),
    ...(dto.lobby_uid !== null && { lobby_uid: dto.lobby_uid }),
    ...(dto.note !== null && { note: dto.note }),
  };
}
