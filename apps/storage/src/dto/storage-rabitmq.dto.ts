import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { ResourceEnum } from '../interfaces/author.interface';
import { TYPEQUERY } from './storage-pagination.dto';
import { Expose } from 'class-transformer';

export class RabitMQStorage {
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  file_name: string;

  @Expose()
  @IsOptional()
  @IsEnum(TYPEQUERY, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEF', {
      message: Object.values(TYPEQUERY).toString(),
    }),
  })
  type?: TYPEQUERY;

  @Expose()
  @IsOptional()
  @IsEnum(ResourceEnum, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEF', {
      message: Object.values(ResourceEnum).toString(),
    }),
  })
  resource?: ResourceEnum;
}
