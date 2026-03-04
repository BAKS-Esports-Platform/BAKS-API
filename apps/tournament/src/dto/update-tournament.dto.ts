import { UserEntity } from '@app/common';
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { TournamentStatus } from '../entities/tournament.entity';
import { OrgStatus } from '../tournament-organizator/entities/tournament-org.entity';
import { CreateTournamentDto } from './create-tournament.dto';

export class UpdateTournamentDto extends PartialType(
  OmitType(CreateTournamentDto, [
    'name',
    'prize_pool',
    'start_at',
    'end_registration',
  ]),
) {}

export class UpdateAdminTournamentDto extends PartialType(CreateTournamentDto) {
  @IsOptional()
  @IsEnum(TournamentStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(OrgStatus).toString(),
    }),
  })
  status?: TournamentStatus;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ADMIN',
    }),
  })
  administrator?: string;
}
