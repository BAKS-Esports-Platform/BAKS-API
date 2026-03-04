import { IsDateAfter, SupportLanguages } from '@app/common';
import { PartialType, PickType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { NewsEntity } from '../entities/news.entity';

export class CreateNewsDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_TITLE',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEWS_TITLE',
    }),
  })
  title: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_DESCRIPTION',
    }),
  })
  description: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_TEXT',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEWS_TEXT',
    }),
  })
  text: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.SEO_DESC',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.SEO_DESC',
    }),
  })
  seo_description: string;

  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.SEO_TAGS',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.SEO_DESC',
    }),
  })
  seo_tags: string[];

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.SEO_TITLE',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.SEO_TITLE',
    }),
  })
  seo_title: string;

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

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_IMAGE_MAIN',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEWS_IMAGE_MAIN',
    }),
  })
  main_image: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.NEWS_IMAGE_PREV',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NEWS_IMAGE_PREV',
    }),
  })
  preview_image: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT', {
      prop: 'validation.CATEGORY_ID',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.CATEGORY_ID',
    }),
  })
  category_id: number;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT', {
      prop: 'validation.GAME_ID',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.GAME_ID',
    }),
  })
  games_id: number;

  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.TRANSLATED', {
        prop: 'validation.PUBLISH',
      }),
    },
  )
  @IsOptional()
  publish_at: string;
}

export class NewsEntityRelation extends PartialType(
  PickType(NewsEntity, ['category', 'games']),
) {}
