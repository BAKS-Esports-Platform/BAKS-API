import { UserEntity } from '@app/common';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export enum TeamOper {
  team_header = 'team-header',
  team_avatar = 'team-avatar',
}

export class RabitMQStorage {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  slug: string;

  @IsOptional()
  @IsEnum(TeamOper, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(TeamOper).toString(),
    }),
  })
  type: TeamOper;
}

export class RabitGuardDto {
  @IsNotEmptyObject()
  @IsObject()
  @Type(() => RabitMQStorage)
  params!: RabitMQStorage;

  @IsNotEmptyObject()
  @IsObject()
  user!: UserEntity;

  @IsBoolean()
  @IsNotEmpty()
  rpc: boolean;
}

export class RabitMQupdate extends RabitMQStorage {
  @IsString()
  @IsNotEmpty()
  file: string;
}
