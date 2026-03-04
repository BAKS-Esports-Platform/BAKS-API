import { SupportLanguages } from '@app/common';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateCategoryDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_CATEGORY',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEWS_CATEGORY',
    }),
  })
  name: string;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.LANGUAGE',
    }),
  })
  @IsEnum(SupportLanguages, {
    message: i18nValidationMessage('validation.NOT_ENUM_LANG', {
      message: Object.values(SupportLanguages).toString(),
    }),
  })
  lang: SupportLanguages;

  slug: string;
}
