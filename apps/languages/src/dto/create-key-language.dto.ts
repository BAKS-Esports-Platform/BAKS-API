import {
  Contains,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export enum CSV_res {
  table = 'table',
}

export class ParseCSVDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  @Contains('csv', {
    message: i18nValidationMessage('validation.CONTAINS.TRANSLATED', {
      prop: 'validation.CSV_RES',
    }),
  })
  file_name: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  @IsEnum(CSV_res, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.CSV_TYPE',
    }),
  })
  type: CSV_res;

  author: number;
}

export class AddLanguageDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  @MaxLength(150, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.TRANS_KEY',
    }),
  })
  key: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TRANS_EN',
    }),
  })
  en: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TRANS_RU',
    }),
  })
  ru: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.CUS_COMMENT',
    }),
  })
  @MaxLength(250, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.CUS_COMMENT',
    }),
  })
  comment: string;

  author: number;
}
