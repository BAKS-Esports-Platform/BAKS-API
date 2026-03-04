import { UserEntity } from '@app/common';
import {
  Contains,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class BugReportTicketDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.SLUG',
    }),
  })
  @IsUrl(
    {},
    {
      message: i18nValidationMessage('validation.NOT_URL.TRANSLATED', {
        prop: 'validation.SLUG',
      }),
    },
  )
  @Contains('baks.gg', {
    message: i18nValidationMessage('validation.NOT_CONTAIN.TRANSLATED', {
      prop: 'validation.SLUG',
    }),
  })
  slug: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NOTE',
    }),
  })
  @MaxLength(300, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.NOTE',
    }),
  })
  note: string;

  @IsOptional()
  author?: UserEntity;
}
