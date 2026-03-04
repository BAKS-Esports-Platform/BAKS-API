import { UserEntity } from '@app/common';
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { Expose } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateOrganizatorDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_NAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TOURNAMENT_NAME',
    }),
  })
  name: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_CONTACT',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_CONTACT',
    }),
  })
  add_info: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_DESCRIPTION',
    }),
  })
  description: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_AVATAR',
    }),
  })
  avatar_image: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_HEADER',
    }),
  })
  header_image: string;

  author: UserEntity;
}

export class ApFormOrganizatorDto {
  @IsEmail(
    {},
    {
      message: i18nValidationMessage('validation.NOT_EMAIL', {}),
    },
  )
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.EMAIL',
    }),
  })
  @Expose()
  @MaxLength(50, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.EMAIL',
    }),
  })
  org_email: string;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_CONTACT',
    }),
  })
  @MaxLength(100, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_CONTACT',
    }),
  })
  org_alt_contact?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORG_FULL_NAME',
    }),
  })
  @Expose()
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ORG_FULL_NAME',
    }),
  })
  @MaxLength(100, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ORG_FULL_NAME',
    }),
  })
  full_name: string;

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
  @MaxLength(50, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TOURNAMENT_ORGANIZATOR_NAME',
    }),
  })
  name: string;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_ROLE',
    }),
  })
  @MaxLength(100, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_ROLE',
    }),
  })
  role?: string;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_SOCIAL',
    }),
  })
  @MaxLength(200, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_SOCIAL',
    }),
  })
  org_social?: string;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_PORTFOLIO',
    }),
  })
  @MaxLength(500, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ORGANIZATOR_PORTFOLIO',
    }),
  })
  org_portfolio?: string;

  @IsOptional()
  author?: UserEntity;
}
export class AddInfOrgDto extends PartialType(
  OmitType(ApFormOrganizatorDto, ['name', 'author']),
) {
  @IsOptional()
  @Expose()
  @IsInt()
  creator_id?: number;
}
