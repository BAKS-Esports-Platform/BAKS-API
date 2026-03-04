import { UserEntity } from '@app/common';
import { NotificationTypeEnum } from '@app/common/notification';
import { IsEnum } from 'class-validator';

export class SystemSocketNotifyDto {
  @IsEnum(NotificationTypeEnum)
  type: NotificationTypeEnum;
  message: string;
  user: UserEntity;
}
