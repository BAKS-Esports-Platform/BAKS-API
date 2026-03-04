import { Match, Mismatch } from '@app/common';
import { PartialType, PickType } from '@nestjs/mapped-types';
import {
  IsNotEmpty,
  IsStrongPassword,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { CreateUserDto } from './create.dto';

export class UpdateUserDto extends PartialType(
  PickType(CreateUserDto, ['nickname', 'password']),
) {
  @ValidateIf((o) => o.password !== null && o.password !== undefined)
  @MinLength(4)
  password: string;
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEW_PASS',
    }),
  })
  @Mismatch('password', {
    message: i18nValidationMessage('validation.NOT_MISMATCH', {
      prop: 'validation.PASSWORDS_OLD_NEW',
    }),
  })
  new_password: string;

  @ValidateIf((o) => o.password !== null && o.password !== undefined)
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.CONF_PASSWORD',
    }),
  })
  @Match('new_password', {
    message: i18nValidationMessage('validation.NOT_MATCH', {
      prop: 'validation.PASSWORDS',
    }),
  })
  confirmation_password: string;
}
