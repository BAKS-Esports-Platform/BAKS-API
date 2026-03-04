import { Match } from '@app/common';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateUserDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.USER_NICKNAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.USER_NICKNAME',
    }),
  })
  nickname: string;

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

  // @IsPhoneNumber(null, {
  //   message: i18nValidationMessage('validation.NOT_VALID_PHONE_NUMBER'),
  // })
  @IsOptional()
  phone: string;

  // @IsStrongPassword(
  //   { minLength: 8, minNumbers: 1, minUppercase: 1 },
  //   {
  //     message: i18nValidationMessage('validation.NOT_STRONG_PASSWORD'),
  //   },
  // )

  @MinLength(4)
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.PASSWORD'
    }),
  })
  password: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.USER_NICKNAME',
    }),
  })
  @Match('password', {
    message: i18nValidationMessage('validation.NOT_MATCH', {
      prop: 'validation.PASSWORDS',
    }),
  })
  confirmation_password: string;
}
