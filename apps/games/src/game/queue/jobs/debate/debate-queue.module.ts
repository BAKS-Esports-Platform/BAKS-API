import { BullModule } from '@nestjs/bull';
import { Global, Module } from '@nestjs/common';
import { GameContainersEnum } from '@ws/session';
import { GamesPackModule } from '../../../../@redis/pack.module';
import { DebateGameService } from '../../../services/games/debate.game';
import { StartGameServerService } from '../../../services/games/start-server.game';
import { SessionGameService } from '../../../services/session.service';
import { DebateQueueProcessor } from './debate-queue.process';
import { GameServerApiModule } from '../../../../game-server/cs/api/game-server/game-server.module';

@Global()
@Module({
  imports: [
    BullModule.registerQueueAsync({
      name: GameContainersEnum.begin,
    }),
    GamesPackModule,
    GameServerApiModule, // Когда появятся еще игры, надо написать фабрику или стратегию для игр.
  ],
  controllers: [],
  providers: [
    DebateQueueProcessor,
    SessionGameService,
    DebateGameService,
    StartGameServerService,
  ],
  exports: [BullModule],
})
export class DebateQueueModule {}
