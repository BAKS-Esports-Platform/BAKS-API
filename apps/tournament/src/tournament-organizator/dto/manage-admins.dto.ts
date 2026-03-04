import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInstance,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { AdminRole } from '../entities/tournament-org-admins.entity';
import { TournamentOrganizatorEntity } from '../entities/tournament-org.entity';
import { UserEntity } from '@app/common';
import { OmitType } from '@nestjs/mapped-types';

export class CreateOrgAdminDto {
  @IsInt()
  @IsNotEmpty()
  user_id: number;

  @IsEnum(AdminRole)
  @IsNotEmpty()
  role: AdminRole;

  @ValidateIf((o) => !o.organizator_slug)
  @IsOptional()
  @IsInstance(TournamentOrganizatorEntity)
  organizator: TournamentOrganizatorEntity;

  @ValidateIf((o) => !o.organizator)
  @IsOptional()
  @IsString()
  organizator_slug: string;

  @IsOptional()
  author?: UserEntity;
}

export class UpdateOrgAdminDto extends OmitType(CreateOrgAdminDto, [
  'organizator',
  'organizator_slug',
]) {}

export class ManageOrgAdminDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ArrayUnique()
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  user_id: number[];

  @IsOptional()
  author?: UserEntity;
}
