import { SupportLanguages } from '@app/common';
import FilePath from '@app/common/utils/upload.utils';
import {
  Contains,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateGamesDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.GAME_NAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.GAME_NAME',
    }),
  })
  name: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.GAME_NAME',
    }),
  })
  @MaxLength(150, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.GAME_DESCRIPTION',
    }),
  })
  description: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TAG_COLOR',
    }),
  })
  tag_color: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TAG_TEXT_COLOR',
    }),
  })
  tag_text_color: string;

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

  // @Contains(FilePath.ADMIN_FILE_PATH.toString(), {
  //   message: i18nValidationMessage('validation.CONTAINS.TRANSLATED', {
  //     prop: 'validation.IMAGE_GAME',
  //
  //   }),
  // })
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.IMAGE_GAME',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.IMAGE_GAME',
    }),
  })
  image: string;

  slug: string;
}
