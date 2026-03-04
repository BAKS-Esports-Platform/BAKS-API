import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameServerEntity } from '../../entities/game_server.entity';
import { RunActionService } from './actions/run.action';
import { StopActionService } from './actions/stop.action';
import { GameServerApiService } from './game-server.service';
import { ServerExternalModule } from '../../server_external/server-external.module';
import { GameServerRegionModule } from '../region/region.module';
import { GameServerModeModule } from '../mode/mode.module';
import { GameServerController } from './game-server.controller';
import { GameServerRepository } from '../../repositories/game.repository';
import { ServerRedisModule } from '../../@redis/server-redis.module';
import { ServerRedisService } from '../../@redis/server-redis.service';
import { GameServerRedisSubscriber } from './rsubs/game_server.sub';

@Module({
  imports: [
    TypeOrmModule.forFeature([GameServerEntity]),
    ServerExternalModule,
    GameServerRegionModule,
    GameServerModeModule,
    ServerRedisModule,
  ],
  controllers: [GameServerController],
  providers: [
    GameServerRepository,
    RunActionService,
    StopActionService,
    GameServerApiService,
    GameServerRedisSubscriber,
  ],
  exports: [GameServerApiService],
})
export class GameServerApiModule implements OnModuleInit {
  constructor(
    private readonly warmupRedis: ServerRedisService,
    private readonly gameServerSub: GameServerRedisSubscriber,
  ) {}
  onModuleInit() {
    const sub = this.warmupRedis.redis.redisClient.duplicate();
    this.gameServerSub.subscribe(sub);
  }
}
