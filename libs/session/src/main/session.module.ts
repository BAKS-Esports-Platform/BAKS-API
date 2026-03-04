import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthGatewayService } from '../gateway/auth-gateway.service';
import { OnGateway } from '../gateway/on.gateway';
import { SystemEventsService } from '../gateway/system-events.service';
import { FriendlistMiddlewareService } from '../middleware/services/friendlist.service';
import { RestoreMiddlewareService } from '../middleware/services/restore.service';
import { SessionMiddlewareService } from '../middleware/services/session.service';
import { SocketMiddleware } from '../middleware/session.middleware';
import { RedisClient } from '../redis/redis.client';
import { SystemModule } from '../system_services/system.module';
import { WsSessionConversationService } from './session-conversation.service';
import { WsInvitesService } from './session-invites.service';
import { WsLobbyService } from './session-lobby.service';
import { WsSessionMessageService } from './session-message.service';
import { WsSessionSystemService } from './session-system.service';
import { WsSessionService } from './session.service';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.SOCIAL_SERVICE,
      ]),
    ),
    SystemModule,
  ],
  providers: [
    WsSessionService,
    WsSessionMessageService,
    WsSessionConversationService,
    WsSessionSystemService,
    WsLobbyService,
    WsInvitesService,
    RedisClient,

    SocketMiddleware,
    RestoreMiddlewareService,
    FriendlistMiddlewareService,
    SessionMiddlewareService,

    OnGateway,
    AuthGatewayService,
    SystemEventsService,
  ],
  exports: [
    WsSessionService,
    WsSessionMessageService,
    WsSessionConversationService,
    WsSessionSystemService,
    WsLobbyService,
    WsInvitesService,
    AuthGatewayService,
    SocketMiddleware,
    SystemEventsService,
    OnGateway,
    RedisClient,
  ],
})
export class SessionModule {}
