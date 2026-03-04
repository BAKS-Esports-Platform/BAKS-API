import { MicroApp, UserEntity } from '@app/common';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { ReportReason } from '../interfaces/ticket.interface';

export class CreateTicketDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.REASON',
    }),
  })
  @IsEnum(ReportReason, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.REASON',
      message: Object.values(ReportReason).toString(),
    }),
  })
  reason: ReportReason;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.APPLICATION',
    }),
  })
  @IsEnum(MicroApp, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.APPLICATION',
      message: Object.values(MicroApp).toString(),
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

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NOTE',
    }),
  })
  note?: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.USER',
    }),
  })
  @IsNumber(
    { allowInfinity: false, allowNaN: false },
    {
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'validation.USER',
      }),
    },
  )
  @Min(1, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'validation.USER',
    }),
  })
  user_id: number;

  @IsOptional()
  author?: UserEntity;
}
