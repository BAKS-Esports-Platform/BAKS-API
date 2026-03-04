import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class ResetUserPassword {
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
  email: string;
}
