import { IsJsonObjectString } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import {
  IsDateString,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { FileAuthorDto } from './author-storage.dto';

export enum TYPEQUERY {
  table = 'table',
  image = 'image',
  avatar = 'avatar',
  teams = 'teams',
  tournaments = 'tournaments',
  json = 'json',
}

export class AdminStoragePagination extends PaginationDto {
  @ValidateIf((o) => o.type != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  type: string;

  @ValidateIf((o) => o.tags != '')
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  tags: string;

  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  search: string;

  @ValidateIf((o) => o.dateFrom != '')
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.DEFAULT'),
    },
  )
  @IsOptional()
  dateFrom: string;

  @ValidateIf((o) => o.dateTo != '')
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.DATE_NOT_STRING.DEFAULT'),
    },
  )
  @IsOptional()
  dateTo: string;

  @ValidateIf((o) => o.fee != '')
  @IsOptional()
  @IsJsonObjectString(FileAuthorDto, {
    message: i18nValidationMessage('validation.IS_JSON_OBJ_STRING.DEFAULT'),
  })
  author: string;
}

export class AdminTagsPagination {
  @ValidateIf((o) => o.tags != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  tags: string;

  @ValidateIf((o) => o.type != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  type: string;
}
