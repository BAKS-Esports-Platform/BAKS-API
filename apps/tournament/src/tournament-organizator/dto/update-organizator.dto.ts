import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { OrgStatus } from '../entities/tournament-org.entity';
import { AddInfOrgDto, CreateOrganizatorDto } from './create-organizator.dto';

export class UpdateOrgDto extends PartialType(
  OmitType(CreateOrganizatorDto, [
    'name',
    'add_info',
    'author',
    'avatar_image',
    'header_image',
  ]),
) {
  @IsOptional()
  @IsObject({
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.ORG_INFO',
    }),
  })
  add_info?: AddInfOrgDto;
}

export class UpdateAdminOrgDto extends PartialType(
  OmitType(CreateOrganizatorDto, ['add_info', 'author']),
) {
  @IsOptional()
  @IsObject({
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.ORG_INFO',
    }),
  })
  add_info?: AddInfOrgDto;

  @IsOptional()
  @IsEnum(OrgStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(OrgStatus).toString(),
    }),
  })
  status?: OrgStatus;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_NAME',
    }),
  })
  name?: string;

  @IsOptional()
  @IsNumber()
  @Max(10)
  @Min(1)
  rank?: number;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ADMIN',
    }),
  })
  responsible_administrator?: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ADMIN_COM',
    }),
  })
  admin_comment?: string;
}
