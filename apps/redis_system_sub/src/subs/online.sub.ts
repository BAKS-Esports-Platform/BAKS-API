import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { WsSessionSystemService } from '@ws/session/main/session-system.service';
import { Redis } from 'ioredis';

@Injectable()
export class RedisOnlineSub {
  private logger = new Logger(RedisOnlineSub.name);

  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communication: ClientProxy,
    private sessionSystemService: WsSessionSystemService,
  ) {}

  async subscribe(redis: Redis) {
    redis.subscribe('__keyspace@0__:online', (err, count) => {
      if (err) {
        this.logger.error('Error subscribe to Redis channel:', err);
        return;
      }
      this.logger.log(`Subscription set "online". Count: ${count}.`);
    });
    redis.on('message', async (/* channel, message */) => {
      const online = await this.sessionSystemService.getOnline();
      console.log(online, 'ok');
      this.communication.emit(CommunicationRpc.Public.ONLINE_UPDATE, online);
    });
    await this.sessionSystemService.initOnlineKey();
  }
}
