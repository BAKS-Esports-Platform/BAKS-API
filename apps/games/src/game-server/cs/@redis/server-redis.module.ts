import { Module } from '@nestjs/common';
import { ServerRedisService } from './server-redis.service';

@Module({
  providers: [ServerRedisService],
  exports: [ServerRedisService],
})
export class ServerRedisModule {}
