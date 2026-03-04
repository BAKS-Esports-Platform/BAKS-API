import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_HEAP } from './constants/redis.constants';
import { THeapData } from '@app/common';

@Injectable()
export class PackHeapRedisService {
  constructor(private readonly redis: RedisClient) {}

  public async addPackToHeap(pack_name: string, count: number): Promise<void> {
    await this.redis.redisClient.zadd(PACK_HEAP, [count, pack_name] as any);
  }

  public async delete_pack_from_heap(pack_name: string): Promise<void> {
    await this.redis.redisClient.zrem(PACK_HEAP, pack_name as any);
  }

  public async get_top_heap(top: number): Promise<THeapData[]> {
    return await this.redis.redisClient
      .zrange(PACK_HEAP, 0, top - 1, 'REV', 'WITHSCORES')
      .then(this.heap_normalize);
  }

  public async incrPackCount(pack_id: string, value: number): Promise<void> {
    await this.redis.redisClient.zincrby(PACK_HEAP, value, pack_id);
  }

  public async getRangeHeap(min: number, max: number): Promise<THeapData[]> {
    return await this.redis.redisClient
      .zrevrangebyscore(PACK_HEAP, max, min, 'WITHSCORES')
      .then(this.heap_normalize);
  }

  private heap_normalize(data: any[]) {
    return data.reduce((result, value, index, array) => {
      if (index % 2 === 0) {
        result.push({
          name: array[index],
          count: array[index + 1],
        });
      }
      return result;
    }, []);
  }
}
