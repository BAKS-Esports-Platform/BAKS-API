import { MicroApp } from '@app/common';
import { ResourceEnum } from '../interfaces/author.interface';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { Expose } from 'class-transformer';

export class FileAuthorDto {
  @IsOptional()
  @Expose()
  @IsEnum(ResourceEnum, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEF', {
      message: Object.values(ResourceEnum).toString(),
    }),
  })
  resource: ResourceEnum;

  @IsOptional()
  @Expose()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT'),
  })
  user_id?: number;

  @IsOptional()
  @Expose()
  @IsEnum(MicroApp, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEF', {
      message: Object.values(MicroApp).toString(),
    }),
  })
  app?: MicroApp;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  slug?: string;

  @IsOptional()
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  server_name?: string;
}
