import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NotificationMsController } from './notification-ms.controller';
import { NotificationsGateway } from './notifications.gateway';
import { MemorySessionStore } from './sessions/ws.session';
import { SystemAuthGatewayService } from './notification-auth.service';
import { EntityRegisterModule } from '../entities/entity-register.module';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
    EntityRegisterModule,
  ],
  controllers: [NotificationMsController],
  providers: [
    NotificationsGateway,
    SystemAuthGatewayService,
    MemorySessionStore,
  ],
  exports: [SystemAuthGatewayService],
})
export class NotificationsGatewayModule {}
