import { Transform, Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { OptionObj } from '../contracts/render-obj.class';
import { KeyStatus } from '../entities/promotion.entities';

export enum TYPEQUERY {
  table = 'table',
  image = 'image',
  avatar = 'avatar',
  teams = 'teams',
  tournaments = 'tournaments',
  json = 'json',
}
export class PromotionCreateDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'const.FILE_NAME',
    }),
  })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.FILE_NAME',
    }),
  })
  file_name: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'const.LANG',
    }),
  })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.LANG ',
    }),
  })
  lang: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'const.PATH',
    }),
  })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.PATH ',
    }),
  })
  route_path: string;

  @IsOptional()
  @IsEnum(KeyStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'const.STATUS',
      message: Object.values(KeyStatus).join(', '),
    }),
  })
  status?: KeyStatus;

  @IsOptional()
  @Type(() => OptionObj)
  options?: OptionObj;
}
