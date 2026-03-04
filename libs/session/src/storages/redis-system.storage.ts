import Redis from 'ioredis';
import { WsSystemInterface } from '../contracts/system.interface';
import { OfflineInterface } from '../contracts/offline.interface';

const OFFLINE_TTL = 30;

export class RedisSystemStorage implements WsSystemInterface, OfflineInterface {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  // online

  async initOnlineKey(): Promise<void> {
    await this.redis.multi().set('online', 0).exec();
  }
  async incrOnline(): Promise<void> {
    await this.redis.multi().incr('online').exec();
  }
  async incrByOnline(count: number): Promise<void> {
    await this.redis.multi().incrby('online', count).exec();
  }
  async decrOnline(): Promise<void> {
    await this.redis.decr('online');
  }
  async getOnline() {
    const data = await this.redis.get('online');
    return data;
  }

  // offline

  async init_offline(session_id: string): Promise<any> {
    const offline_key = `offline:${session_id}`;
    await this.redis
      .multi()
      .set(offline_key, session_id)
      .expire(offline_key, OFFLINE_TTL)
      .exec();
  }
  async remove_offline(session_id: string): Promise<boolean> {
    const offline_key = `offline:${session_id}`;
    return !!(await this.redis.del(offline_key, session_id));
  }
}
