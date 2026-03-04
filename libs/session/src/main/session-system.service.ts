import { Injectable } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import { WsSystemInterface } from '../contracts/system.interface';
import { RedisSystemStorage } from '../storages/redis-system.storage';
import { OfflineInterface } from '../contracts/offline.interface';

@Injectable()
export class WsSessionSystemService
  implements WsSystemInterface, OfflineInterface
{
  private system_storage: WsSystemInterface & OfflineInterface;

  constructor(public readonly redis: RedisClient) {
    this.resolver();
  }

  // online

  async initOnlineKey(): Promise<void> {
    await this.system_storage.initOnlineKey();
  }
  async incrOnline(): Promise<void> {
    await this.system_storage.incrOnline();
  }
  async incrByOnline(count: number): Promise<void> {
    await this.system_storage.incrByOnline(count);
  }
  async getOnline() {
    return await this.system_storage.getOnline();
  }
  async decrOnline(): Promise<void> {
    await this.system_storage.decrOnline();
  }

  // offline

  async init_offline(session_id: string): Promise<any> {
    await this.system_storage.init_offline(session_id);
  }
  async remove_offline(session_id: string): Promise<boolean> {
    return await this.system_storage.remove_offline(session_id);
  }

  // resolver

  private resolver() {
    this.system_storage = new RedisSystemStorage(this.redis.redisClient);
  }
}
