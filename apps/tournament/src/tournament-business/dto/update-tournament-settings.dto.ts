import { PartialType } from '@nestjs/mapped-types';
import {
  AbstractTournamentCreateDto,
  TournamentSettingsClass,
  TournamentSettingsCreateDto,
} from './create-tournament-settings.dto';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { ParametrStatus } from '../entities/tournament-settings.entity';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateTournamentSettingsDto extends PartialType(
  AbstractTournamentCreateDto,
) {
  @IsOptional()
  @IsEnum(ParametrStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(ParametrStatus).toString(),
    }),
  })
  status: ParametrStatus;
}

export class UpdateSettingDto extends PartialType(TournamentSettingsCreateDto) {
  @IsOptional()
  @IsEnum(ParametrStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(ParametrStatus).toString(),
    }),
  })
  status: ParametrStatus;
}

export class UpdateSettingClass extends PartialType(TournamentSettingsClass) {
  @IsOptional()
  @IsEnum(ParametrStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(ParametrStatus).toString(),
    }),
  })
  status?: ParametrStatus;

  @IsOptional()
  id?: number;
}
