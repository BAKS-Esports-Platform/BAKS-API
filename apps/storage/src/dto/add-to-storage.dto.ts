import { UserEntity } from '@app/common';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { MicroApp } from '@app/common/data-types/enums/microapp.enum';
import { ResourceEnum } from '../interfaces/author.interface';
import { CropImage } from '../interfaces/crop-image.interface';

export enum Operation {
  org_header = 'org-header',
  org_avatar = 'org-avatar',
  tour_header = 'tour-header',
  tour_avatar = 'tour-avatar',
  team_header = 'team-header',
  team_avatar = 'team-avatar',
}
export class AddToStorageDto {
  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.FILE_TAGS',
    }),
  })
  @ArrayMaxSize(5, {
    message: i18nValidationMessage('validation.MAX_ARRAY.TRANSLATED', {
      prop: 'validation.FILE_TAGS',
    }),
  })
  @MaxLength(15, {
    each: true,
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.FILE_TAGS',
    }),
  })
  file_tags: string[];

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.CUS_COMMENT',
    }),
  })
  @MaxLength(100, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.CUS_COMMENT',
    }),
  })
  custom_comment: string;

  @IsOptional()
  resource?: ResourceEnum;

  @IsOptional()
  server_name?: ResourceEnum;

  @IsOptional()
  coordinates?: CropImage;

  author: UserEntity;
  file_name: string[];
  file_path: string;
}

export class AppStorageDto {
  file_name: string;
  file_path: string;
  @IsOptional()
  coordinates?: CropImage;
  author: string;
  user?: UserEntity;
}
export class MicroAppStorage {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.APP',
    }),
  })
  @IsEnum(MicroApp, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.APP',
      message: Object.values(MicroApp).toString(),
    }),
  })
  app!: MicroApp;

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
  slug!: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_ID_DTO',
    }),
  })
  @IsEnum(Operation, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.TYPE',
      message: Object.values(Operation).toString(),
    }),
  })
  type!: Operation;
}
