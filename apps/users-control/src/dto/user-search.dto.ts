import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserSearchDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.SEARCH_USER',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'const.SEARCH_USER',
    }),
  })
  search: string;

  @Type(() => Number)
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'const.TAKE',
    }),
  })
  @Min(1, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'const.TAKE',
    }),
  })
  @Max(10, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'const.TAKE',
    }),
  })
  @IsOptional()
  readonly take?: number = 5;
}
