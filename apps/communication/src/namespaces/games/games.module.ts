import { Module } from '@nestjs/common';
import { GamesService } from './games.service';
import { GamesGateway } from './games.gateway';
import { GamesController } from './games.controller';
import { NotificationGameService } from './services/notification.service';
import { GamesPackModule } from './@redis/pack.module';
import { AcceptService } from './services/actions/accept.service';
import { DeclineService } from './services/actions/decline.service';
import { ConnectionGameService } from './services/connection.service';
import { GameLobbyService } from './services/game_lobby/game.service';
import { GamesRpcModule } from './@rpc/rpc.module';
import { BanService } from './services/actions/ban.service';
import { StartServerService } from './services/actions/start_server.service';
import { FinishServerService } from './services/actions/finish_server.service';

@Module({
  imports: [GamesPackModule, GamesRpcModule],
  controllers: [GamesController],
  providers: [
    GamesGateway,
    GamesService,
    ConnectionGameService,
    NotificationGameService,
    AcceptService,
    DeclineService,
    GameLobbyService,
    BanService,
    StartServerService,
    FinishServerService,
  ],
  exports: [GamesService],
})
export class GamesGatewayModule {}
