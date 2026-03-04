import { PartialType } from '@nestjs/mapped-types';
import { CreateTicketDto } from './create-ticket.dto';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import {
  ReportPriority,
  ReportResource,
} from '../entities/report_guard.entity';

export class UpdateTicketDto extends PartialType(CreateTicketDto) {
  @IsOptional()
  @IsBoolean({
    each: true,
    message: i18nValidationMessage('validation.NOT_BOOLEAN.TRANSLATED', {
      prop: 'validation.CONFIRMED',
    }),
  })
  confirmed: boolean;

  @IsOptional()
  @IsEnum(ReportPriority, {
    each: true,
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.PRIORITY',
      message: Object.values(ReportPriority).toString(),
    }),
  })
  priority: ReportPriority;

  @IsOptional()
  @IsEnum(ReportResource, {
    each: true,
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.RESOURS',
      message: Object.values(ReportResource).toString(),
    }),
  })
  resource: ReportResource;
}
