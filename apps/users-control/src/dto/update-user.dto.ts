import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserUpdateDto { 
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  nickname?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  email?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  slug?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  phone?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  steam_id?: string;

  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.DEFAULT'),
  })
  @IsOptional()
  is_banned?: boolean;

  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.DEFAULT'),
  })
  @IsOptional()
  email_verify?: boolean;
}
