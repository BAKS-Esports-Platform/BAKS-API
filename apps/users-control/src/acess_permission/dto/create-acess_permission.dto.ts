import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PayloadPermissionAddClass } from '../contracts/access-permission-add.class';

export class CreateAcessPermissionDto {
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'const.USERID',
    }),
  })
  user_id: number;

  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'const.PERMISSION',
    }),
  })
  @ArrayUnique((item: PayloadPermissionAddClass) => item.resource, {
    message: i18nValidationMessage('validation.NOT_UNIQUE_ARRAY.TRANSLATED', {
      prop: 'const.PERMISSION',
    }),
  })
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'const.PERMISSION',
    }),
  })
  @ValidateNested({ each: true })
  @Type(() => PayloadPermissionAddClass)
  permission: PayloadPermissionAddClass[];
}
