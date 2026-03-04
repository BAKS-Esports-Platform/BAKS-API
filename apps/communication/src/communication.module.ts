import { Module } from '@nestjs/common';
import { CommunicationController } from './communication.controller';
import { CommunicationService } from './communication.service';
import { PrivateGatewayModule } from './private/private.module';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { SessionModule } from '@ws/session';
import { CommunicationGateway } from './communication.gateway';
import { LoggerModule } from '@app/common';
import { FriendsService } from './@services/friend.service';
import { NotificationGatewayModule } from './notifications/notification.module';
import { PublicGatewayModule } from './public/public.module';
import { BlacklistService } from './@services/blacklist.service';
import { OfflineService } from './@services/offline.service';
import { LobbyGatewayModule } from './namespaces/lobby/lobby.module';
import { GamesGatewayModule } from './namespaces/games/games.module';

@Module({
  imports: [
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),
        RABBITMQ_URI: Joi.string().required(),
        REDIS_URL: Joi.string().required(),
      }),
    }),
    SessionModule,
    PrivateGatewayModule,
    NotificationGatewayModule,
    PublicGatewayModule,
    LobbyGatewayModule,
    GamesGatewayModule,
  ],
  controllers: [CommunicationController],
  providers: [
    CommunicationService,
    CommunicationGateway,
    FriendsService,
    BlacklistService,
    OfflineService,
  ],
})
export class CommunicationModule {}
