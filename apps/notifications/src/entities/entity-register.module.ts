import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsEntity } from './notification.entity';
import { NotificationRepository } from './notifications.repository';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([NotificationsEntity])],
  providers: [NotificationRepository],
  exports: [NotificationRepository],
})
export class EntityRegisterModule {}
