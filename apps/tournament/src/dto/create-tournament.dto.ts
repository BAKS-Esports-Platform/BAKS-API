import { UserEntity } from '@app/common';
import { IsDateAfter } from '@app/common/decorators/date-after.decorator';
import { IsPowerOf } from '@app/common/decorators/raised.validator';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsDecimal,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class TourPrizes {
  place: number;
  quantity: number;
  currency: string;
}

export class CreateTournamentDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ORGANIZATOR_NAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ORGANIZATOR_NAME',
    }),
  })
  name: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.TEAM_NUMBER',
    }),
  })
  @Min(2, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'validation.TEAM_NUMBER',
    }),
  })
  @Max(2048, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TEAM_NUMBER',
    }),
  })
  @IsPowerOf(2, {
    message: i18nValidationMessage('validation.POWER.TRANSLATED', {
      prop: 'validation.TEAM_NUMBER',
      pow: 2,
    }),
  })
  @IsOptional()
  teams_limit?: number;

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.PRIZE_POOL',
    }),
  })
  @ArrayMaxSize(64, {
    message: i18nValidationMessage('validation.MAX_ARRAY.TRANSLATED', {
      prop: 'validation.PRIZE_POOL',
    }),
  })
  @Type(() => TourPrizes)
  prize_pool: TourPrizes[];

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_DESCRIPTION',
    }),
  })
  @MaxLength(150, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TOURNAMENT_DESCRIPTION',
    }),
  })
  description: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_PREVIEW_IMAGE',
    }),
  })
  preview_image: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_TEXT',
    }),
  })
  text: string;

  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.TRANSLATED', {
        prop: 'validation.END_REG_TIME',
      }),
    },
  )
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.END_REG_TIME',
    }),
  })
  @IsDateAfter(undefined, {
    message: i18nValidationMessage('validation.DATE_NOT_AFTER.CURRENT', {
      prop: 'validation.END_REG_TIME',
    }),
  })
  end_registration: string;

  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.TRANSLATED', {
        prop: 'validation.START_AT_TIME',
      }),
    },
  )
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.START_AT_TIME',
    }),
  })
  @IsDateAfter('end_registration_time', {
    message: i18nValidationMessage('validation.DATE_NOT_AFTER.COMPARE', {
      prop: 'validation.START_AT_TIME',
      check: 'validation.END_REG_TIME',
    }),
  })
  start_at: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.SETTING_ID',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.SETTING_ID',
    }),
  })
  @Min(1, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'validation.SETTING_ID',
    }),
  })
  setting_id: number;

  @IsOptional()
  @IsDecimal(
    { decimal_digits: '0,6' },
    {
      message: i18nValidationMessage('validation.NOT_DECIMAL.TRANSLATED', {
        prop: 'validation.TOUR_FEE',
      }),
    },
  )
  fee: string;

  @IsOptional()
  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.TRANSLATED', {
      prop: 'validation.PRIVATE_TOUR',
    }),
  })
  private: boolean;

  author: UserEntity;

  organizator_slug: string;
}
