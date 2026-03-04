import { Expose } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export enum StorageUser {
  avatar = 'user_avatar',
  header = 'user_header',
}

export class UpdateStorageDto {
  @Expose()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  file_name: string;

  @Expose()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  user_id: number;

  @Expose()
  @IsEnum(StorageUser, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEF', {
      message: Object.values(StorageUser).toString(),
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  resource: StorageUser;
}
