import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInstance,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import {
  ReportPriority,
  ReportResource,
} from '../entities/report_guard.entity';
import { DateRangeFilterDto } from './date-range.dto';
import {
  ReportTicketDto,
  SearchTicketDto,
  SearchTicketsDto,
} from './ticket.dto';

export class FindTicketsDto {
  @IsOptional()
  @IsNumber(
    { allowInfinity: false, allowNaN: false },
    {
      each: true,
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'ID',
      }),
    },
  )
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'ID',
    }),
  })
  id: number[];

  @IsOptional()
  @IsNumber(
    { allowInfinity: false, allowNaN: false },
    {
      each: true,
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'validation.SUSPECTS',
      }),
    },
  )
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.SUSPECTS',
    }),
  })
  user_id: number[];

  @IsOptional()
  @IsEnum(ReportPriority, {
    each: true,
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.PRIORITY',
      message: Object.values(ReportPriority).toString(),
    }),
  })
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.PRIORITY',
    }),
  })
  priority: ReportPriority[];

  @IsOptional()
  @IsEnum(ReportResource, {
    each: true,
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.RESOURS',
      message: Object.values(ReportResource).toString(),
    }),
  })
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.RESOURS',
    }),
  })
  resource: ReportResource[];

  @IsOptional()
  @IsBoolean({
    each: true,
    message: i18nValidationMessage('validation.NOT_BOOLEAN.TRANSLATED', {
      prop: 'validation.CONFIRMED',
    }),
  })
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.CONFIRMED',
    }),
  })
  @ArrayMaxSize(2, {
    message: i18nValidationMessage('validation.MAX_ARRAY.TRANSLATED', {
      prop: 'validation.CONFIRMED',
    }),
  })
  confirmed: boolean[];

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.TICKET',
    }),
  })
  @IsInstance(ReportTicketDto, {
    each: true,
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.TICKET',
    }),
  })
  ticket: SearchTicketDto[] | SearchTicketsDto[];

  @IsOptional()
  @IsInstance(DateRangeFilterDto, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.CALENDAR',
    }),
  })
  date: DateRangeFilterDto;
}

// export class PaginationAndFindTicketsDto extends IntersectionType(
//   PaginationDto,
//   PartialType(FindTicketsDto),
// ) {}
