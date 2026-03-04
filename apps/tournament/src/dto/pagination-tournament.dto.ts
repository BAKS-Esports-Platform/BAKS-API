import { Json } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { IsJsonArrayString } from '@app/common/decorators/array-string.decorator';
import { IsJsonObjectString } from '@app/common/decorators/object-string.decorator';
import {
  IsBoolean,
  IsDateString,
  IsDecimal,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { TournamentStatus } from '../entities/tournament.entity';

export class TourFeePag {
  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.DEFAULT'),
  })
  readonly exist: boolean;

  @IsOptional()
  @IsDecimal(
    { decimal_digits: '0,6' },
    {
      message: i18nValidationMessage('validation.NOT_DECIMAL.DEFAULT'),
    },
  )
  readonly min?: string;

  @IsOptional()
  @IsDecimal(
    { decimal_digits: '0,6' },
    {
      message: i18nValidationMessage('validation.NOT_DECIMAL.DEFAULT'),
    },
  )
  readonly max?: string;
}

export class TourDatePag {
  @IsOptional()
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.DEFAULT'),
    },
  )
  readonly dateFrom?: string;

  @IsOptional()
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.DEFAULT'),
    },
  )
  readonly dateTo?: string;
}
export class TournamentCabinet {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  readonly slug: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  readonly tour_slug: string;
}

export class TournamentsAdminPagination extends PaginationDto {
  @IsOptional()
  @Json(
    ['status', 'organizator.slug'],
    [
      {
        type: 'enum',
        key: 'status',
        enum: TournamentStatus,
      },
    ],
  )
  declare readonly filter: any;
}

export class TournamentsOrgPagination extends PaginationDto {
  @IsOptional()
  @Json([
    'org.slug',
    'tour.status',
    'game.name',
    'organizator.slug',
    'duty.name',
    'org.rank',
  ])
  declare readonly filter: any;

  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  readonly search?: string;

  @ValidateIf((o) => o.regions != '')
  @IsOptional()
  @IsJsonArrayString({
    message: i18nValidationMessage('validation.IS_JSON_ARRAY_STRING.DEFAULT'),
  })
  readonly regions?: string;

  @ValidateIf((o) => o.statuses != '')
  @IsOptional()
  @IsJsonArrayString({
    message: i18nValidationMessage('validation.IS_JSON_ARRAY_STRING.DEFAULT'),
    enum: TournamentStatus,
  })
  readonly statuses?: TournamentStatus;

  @ValidateIf((o) => o.fee != '')
  @IsOptional()
  @IsJsonObjectString(TourFeePag, {
    message: i18nValidationMessage('validation.IS_JSON_OBJ_STRING.DEFAULT'),
  })
  readonly fee: string;

  @ValidateIf((o) => o.start_at != '')
  @IsOptional()
  @IsJsonObjectString(TourDatePag, {
    message: i18nValidationMessage('validation.IS_JSON_OBJ_STRING.DEFAULT'),
  })
  readonly start_at: string;

  @ValidateIf((o) => o.end_registration != '')
  @IsOptional()
  @IsJsonObjectString(TourDatePag, {
    message: i18nValidationMessage('validation.IS_JSON_OBJ_STRING.DEFAULT'),
  })
  readonly end_registration: string;
}

export class TogsTourPag {
  @IsOptional()
  @ValidateIf((o) => o.org_slug != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  readonly org_slug: string;
}
