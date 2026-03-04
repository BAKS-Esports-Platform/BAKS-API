import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_COUNTER } from './constants/redis.constants';

@Injectable()
export class PackCounterRedisService {
  constructor(private readonly redis: RedisClient) {}

  async initPackId(): Promise<void> {
    await this.redis.redisClient.set(PACK_COUNTER, 1);
  }

  async incrPackId(): Promise<void> {
    await this.redis.redisClient.multi().incr(PACK_COUNTER).exec();
  }

  async decrPackId(): Promise<void> {
    await this.redis.redisClient.multi().decr(PACK_COUNTER).exec();
  }

  async getPackId(): Promise<string> {
    const data = await this.redis.redisClient.get(PACK_COUNTER);
    return data;
  }
}
