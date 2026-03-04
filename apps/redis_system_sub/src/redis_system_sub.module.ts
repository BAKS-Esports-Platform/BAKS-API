import { Module, OnModuleInit } from '@nestjs/common';
import { RedisSystemSubService } from './redis_system_sub.service';
import { SessionModule } from '@ws/session';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { WsSessionSystemService } from '@ws/session/main/session-system.service';
import { SystemRpcModule } from './@rpc/rpc.module';
import { RedisOnlineSub } from './subs/online.sub';
import { RedisOfflineSub } from './subs/offline.sub';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        RABBITMQ_URI: Joi.string().required(),
        REDIS_URL: Joi.string().required(),
      }),
    }),
    SystemRpcModule,
    SessionModule,
  ],
  controllers: [],
  providers: [RedisSystemSubService, RedisOnlineSub, RedisOfflineSub],
})
export class RedisSystemSubModule implements OnModuleInit {
  constructor(
    private readonly systemService: WsSessionSystemService,

    private readonly onlineSup: RedisOnlineSub,
    private readonly offlineSup: RedisOfflineSub,
  ) {}

  async onModuleInit() {
    await this.systemService.initOnlineKey();
    const sub = this.systemService.redis.redisClient.duplicate();
    this.onlineSup.subscribe(sub);
    this.offlineSup.subscribe(sub);
  }
}
