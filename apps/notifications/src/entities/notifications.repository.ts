import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationsEntity } from './notification.entity';

@Injectable()
export class NotificationRepository extends AbstractRepository<NotificationsEntity>(
  NotificationsEntity,
) {
  protected readonly logger = new Logger(NotificationRepository.name);
}
