import { AbstractEntity } from '@app/common';
import { Column, Entity } from 'typeorm';
import { NotificationStatusEnum } from './notifications.enums.dto';
import { NotificationTypeEnum } from '@app/common/notification';

@Entity('notifications')
export class NotificationsEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: NotificationTypeEnum, nullable: false })
  type: NotificationTypeEnum;

  @Column({ nullable: true })
  message: string;

  @Column({ type: 'json', nullable: true })
  data: any;

  @Column({ nullable: false })
  user_id: number;

  @Column({ type: 'enum', enum: NotificationStatusEnum, nullable: false })
  status: NotificationStatusEnum;

  @Column({ type: 'timestamp', default: null })
  created_at: Date;
}
