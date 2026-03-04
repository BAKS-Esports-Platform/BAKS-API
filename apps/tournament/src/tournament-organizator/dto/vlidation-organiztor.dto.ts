import { UserEntity } from '@app/common';
import { IsBoolean, IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateAdmDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ORG_INVITE',
    }),
  })
  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.TRANSLATED', {
      prop: 'validation.ORG_INVITE',
    }),
  })
  confirm: boolean;
}
