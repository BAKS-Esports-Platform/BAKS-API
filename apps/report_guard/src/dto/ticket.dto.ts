import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { ReportReason } from '../interfaces/ticket.interface';
import { MicroApp } from '@app/common';
import { PartialType } from '@nestjs/mapped-types';

export class ReportTicketDto {
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NOTE',
    }),
  })
  note?: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.REASON',
    }),
  })
  @IsEnum(ReportReason, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.REASON',
    }),
  })
  reason: ReportReason;

  @IsOptional()
  @IsNumber(
    {},
    {
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'validation.COMPLAINER',
      }),
    },
  )
  user_id?: number;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.APP',
      space: '',
    }),
  })
  @IsEnum(MicroApp, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.APP',
    }),
  })
  app: MicroApp;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.SLUG',
    }),
  })
  slug?: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.LOBBYUID',
    }),
  })
  lobby_uid?: string;
}

export class SearchTicketsDto {
  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.REASON',
    }),
  })
  @IsEnum(ReportReason, {
    each: true, // Validates each value in the array
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.REASON',
    }),
  })
  reason?: ReportReason[];

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.APP',
    }),
  })
  @IsEnum(MicroApp, {
    each: true, // Validates each value in the array
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.APP',
    }),
  })
  app?: MicroApp[];

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.COMPLAINER',
    }),
  })
  @IsNumber(
    {},
    {
      each: true, // Validates each value in the array
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'validation.COMPLAINER',
      }),
    },
  )
  user_id?: number[];

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.SLUG',
    }),
  })
  @IsString({
    each: true, // Validates each value in the array
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.SLUG',
    }),
  })
  slug?: string[];

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.LOBBYUID',
    }),
  })
  @IsString({
    each: true, // Validates each value in the array
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.LOBBYUID',
    }),
  })
  lobby_uid?: string[];
}

export class SearchTicketDto extends PartialType(ReportTicketDto) {}
