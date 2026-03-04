import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsNumber,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class DeleteTeamTourDto {
  @ArrayUnique({
    message: i18nValidationMessage('validation.ARRAY_NOT_UNIQUE', {}),
  })
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.ARRAY_NOT_EMPTY', {}),
  })
  @ArrayMaxSize(100, {
    message: i18nValidationMessage('validation.MAX_ARRAY.DEFAULT', {}),
  })
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.DEFAULT', {}),
  })
  @IsNumber(
    {},
    {
      each: true,
      message: i18nValidationMessage('validation.NOT_NUMBER_NESTED.DEFAULT'),
    },
  )
  tour_ids: number[];
}
