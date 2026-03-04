import { Inject, Injectable, Logger } from '@nestjs/common';
import { MicroservicesBootstrap, CommunicationRpc } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import Redis from 'ioredis';
import { WarmupRedisSub } from '../dto/redis.sub';
import { GameServerRedis } from '../../../@redis/dto/server.dto';
import { EGameServerRunStatus } from '@app/common/server/game_server.types';
import { ServerRedisService } from '../../../@redis/server-redis.service';

@Injectable()
export class GameServerRedisSubscriber {
  private readonly logger = new Logger(GameServerRedisSubscriber.name);

  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communicationService: ClientProxy,
    private readonly warmupRedis: ServerRedisService,
  ) {}

  public async subscribe(sub: Redis) {
    sub.psubscribe('__key*__:server:*', (err, count) => {
      if (err) {
        this.logger.error('Error subscribe to Redis server:*', err);
        return;
      }
      this.logger.log(`Subscription set "server:*". Count: ${count}.`);
    });
    sub.on('pmessage', async (pattern, channel: string, message) => {
      const _channel_class = new WarmupRedisSub(channel);
      const server = await this.warmupRedis.getServer(
        _channel_class.redisServerKey,
      );
      if (!server || server.process) {
        return;
      }
      if (_channel_class.isCompetitive()) {
        server.pack = _channel_class.pack;
        return this.competitive_status(server);
      }
      if (server) {
        this.communicationService.emit(
          CommunicationRpc.Public.WARMAP_UPDATE,
          server,
        );
      }
    });
  }

  private async competitive_status(server: GameServerRedis) {
    const actions = {
      [EGameServerRunStatus.started]: this.game_server_started.bind(this),
      [EGameServerRunStatus.finished]: this.game_server_finished.bind(this),
      default: () => {
        return;
      },
    };
    return await (actions[server.run_status] ?? actions['default'])(
      server as any,
    );
  }

  private game_server_started(server: GameServerRedis) {
    const payload = {
      pack: server.pack,
      server: {
        server_id: server.server_id,
        payload: server.server_credentials,
      },
    };
    this.communicationService.emit(
      CommunicationRpc.Games.SERVER_STARTED,
      payload,
    );
  }

  private async game_server_finished(server: GameServerRedis) {
    const payload = {
      pack: server.pack,
      server: {
        server_id: server.server_id,
      },
    };
    server.process = true;
    await this.warmupRedis.setServer(
      `${server.server_id}:${server.pack}`,
      server.data_for_save,
    );
    // this.communicationService.emit(
    //   CommunicationRpc.Games.SERVER_FINISHED,
    //   payload,
    // );
  }
}
