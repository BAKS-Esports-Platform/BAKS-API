import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_HEAP } from './constants/redis.constants';

@Injectable()
export class PackHeapRedisService {
  constructor(private readonly redis: RedisClient) {}

  public async update_heap(pack_name: string, count: number): Promise<void> {
    await this.redis.redisClient.zadd(PACK_HEAP, [count, pack_name] as any);
  }
}
