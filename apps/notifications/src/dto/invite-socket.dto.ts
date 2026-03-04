import { UserEntity } from '@app/common';
import { NotificationTypeEnum } from '@app/common/notification';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

export class PersonalSocketNotifyDto {
  @IsEnum(NotificationTypeEnum)
  type: NotificationTypeEnum;
  @IsNotEmpty()
  to: UserEntity;
  @IsNotEmpty()
  from: UserEntity;
  @IsOptional()
  message?: string;
}
