import { ServersRegions, SocialMediaUser, SupportLanguages } from '@app/common';
import { IsValidTimezone } from '@app/common/decorators/time-zone.decorator';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateUserSettingDto {
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ADDRESS',
    }),
  })
  address: string;

  @IsOptional()
  @IsValidTimezone({
    message: i18nValidationMessage('validation.NOT_VALID_TIMEZONE'),
  })
  time_zone: string;

  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.SOCIAL_MEDIA_LIST',
    }),
  })
  @ArrayMaxSize(20, {
    message: i18nValidationMessage('validation.MAX_ARRAY.TRANSLATED', {
      prop: 'validation.SOCIAL_MEDIA_LIST',
    }),
  })
  @ValidateNested({ each: true })
  @Type(() => SocialMediaUser)
  social_media: SocialMediaUser[];

  @IsOptional()
  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.TRANSLATED', {
      prop: 'validation.PERSONAL_INFO',
    }),
  })
  hide_personal: boolean;

  @IsOptional()
  @IsEnum(SupportLanguages, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.LIB_PREFER_LANGUAGE',
      message: Object.values(SupportLanguages).toString(),
    }),
  })
  language: SupportLanguages;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.DESCRIPTION',
    }),
  })
  @MaxLength(300, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.DESCRIPTION',
    }),
  })
  description: string;

  @IsOptional()
  @IsEnum(ServersRegions, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.LIB_GAME_SERVER_REGION',
      message: Object.values(ServersRegions).toString(),
    }),
  })
  region: ServersRegions;
}
