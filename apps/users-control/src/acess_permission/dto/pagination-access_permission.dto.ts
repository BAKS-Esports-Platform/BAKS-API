import { IsJsonArrayString } from '@app/common';
import { IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AccessPermAllDto {
  @IsOptional()
  @IsJsonArrayString({
    regex: /^\d+$/,
    message: i18nValidationMessage('validation.IS_JSON_ARRAY_STRING.DEFAULT'),
  })
  users_id: string;
}
