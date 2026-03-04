import { PickType } from '@nestjs/mapped-types';
import { CreateUserDto } from '../user/dto/create.dto';
import { IsNotEmpty, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class ReqResetPassDto extends PickType(CreateUserDto, ['email']) {}

export class RecoverPassDto extends PickType(CreateUserDto, [
  'password',
  'confirmation_password',
]) {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING'),
  })
  @IsNotEmpty()
  token: string;
}
