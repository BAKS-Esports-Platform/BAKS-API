import { PaginationDto } from '@app/common/contracts/pagination';
import {
  IsOptional,
  ValidateIf,
  IsString,
  IsEnum,
  IsNotEmpty,
  IsNumberString,
} from 'class-validator';
import { ParametrStatus } from '../entities/tournament-settings.entity';
import { i18nValidationMessage } from 'nestjs-i18n';
import { Json } from '@app/common';

export class TournamentsInstanceSettingsPagination extends PaginationDto {
  @ValidateIf((o) => o.status != '')
  @IsEnum(ParametrStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(ParametrStatus).toString(),
    }),
  })
  @IsOptional()
  status: ParametrStatus;

  @Json(['name', 'server_value', 'status'])
  @IsOptional()
  declare filter: any;
}

export class TournamentsSettingsPagination extends PaginationDto {
  @IsOptional()
  @ValidateIf((o) => o.status != '')
  @IsEnum(ParametrStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(ParametrStatus).toString(),
    }),
  })
  status: ParametrStatus;

  @IsOptional()
  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  search: string;

  @IsOptional()
  @Json(['game.name', 'duty.name', 'regions.name'])
  declare filter: any;
}

export class TournamentsInstanceSettingsParams {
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
  setting: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_ID_DTO',
    }),
  })
  @IsNumberString(
    { no_symbols: true },
    {
      message: i18nValidationMessage(
        'validation.NOT_STRING_NUMBER.TRANSLATED',
        {
          prop: 'validation.ABSTRACT_ID_DTO',
        },
      ),
    },
  )
  id: string;
}

export class TournamentsSettingsId {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_ID_DTO',
    }),
  })
  @IsNumberString(
    { no_symbols: true },
    {
      message: i18nValidationMessage(
        'validation.NOT_STRING_NUMBER.TRANSLATED',
        {
          prop: 'validation.ABSTRACT_ID_DTO',
        },
      ),
    },
  )
  id: string;
}

export class TournamentsCabinetOne {
  @IsNotEmpty()
  @IsString()
  slug: string;

  @IsNotEmpty()
  @IsString()
  tour_slug: string;
}
