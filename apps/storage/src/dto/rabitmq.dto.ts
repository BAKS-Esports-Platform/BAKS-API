import { UserEntity } from '@app/common';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
} from 'class-validator';
import { RabitMQStorage } from './storage-rabitmq.dto';

export class RabitGuardDto {
  @IsNotEmptyObject()
  @IsObject()
  @Type(() => RabitMQStorage)
  body!: RabitMQStorage;

  @IsNotEmptyObject()
  @IsObject()
  user?: UserEntity;

  @IsBoolean()
  @IsNotEmpty()
  rpc: boolean;
}
