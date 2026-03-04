import { ServersRegions, UserEntity } from '@app/common';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
export class CreateTeamDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TEAM_NAME',
    }),
  })
  @MaxLength(100, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TEAM_NAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_NAME',
    }),
  })
  name: string;

  @IsEnum(ServersRegions, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEFAULT', {
      message: Object.values(ServersRegions).toString(),
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_REGION',
    }),
  })
  region: ServersRegions;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TEAM_DESCRIPTION',
    }),
  })
  @MaxLength(300, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TEAM_DESCRIPTION',
    }),
  })
  description: string;

  author?: UserEntity;
}
