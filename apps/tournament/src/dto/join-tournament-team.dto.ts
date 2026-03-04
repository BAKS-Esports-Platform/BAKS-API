import { UserEntity } from '@app/common';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export enum JoinType {
  solo = 'solo',
  team = 'team',
}

export class TourJoiningTeam {
  @IsEnum(JoinType, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEFAULT', {
      message: Object.values(JoinType).toString(),
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  type: JoinType;

  @ValidateIf((o) => o.type === JoinType.team)
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  slug?: string;

  @ValidateIf((o) => o.type === JoinType.team)
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY_ARRAY.DEFAULT', {}),
  })
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.DEFAULT', {}),
  })
  @ArrayUnique({
    message: i18nValidationMessage('validation.NOT_UNIQUE_ARRAY.DEFAULT', {}),
  })
  @ArrayMaxSize(10, {
    message: i18nValidationMessage('validation.MAX.DEFAULT', {}),
  })
  @IsNumber(
    {},
    {
      each: true,
      message: i18nValidationMessage('validation.NOT_NUMBER_NESTED.DEFAULT'),
    },
  )
  roster?: number[];

  @IsOptional()
  author?: UserEntity;
}

export class ApproveJoining {
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT'),
  })
  participant_id: number;

  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT'),
  })
  confirmed: boolean;

  @IsOptional()
  author?: UserEntity;
}
