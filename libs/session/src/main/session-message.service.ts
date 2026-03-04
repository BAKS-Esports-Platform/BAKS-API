import { Injectable } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import {
  SingleMessageInterface,
  WsMessageInterface,
} from '../contracts/message.interface';
import { RedisMessageStorage } from '../storages/redis-message.storage';

@Injectable()
export class WsSessionMessageService {
  private message_storage: WsMessageInterface;

  constructor(public readonly redis: RedisClient) {
    this.resolver();
  }

  saveMessage(message: SingleMessageInterface): void {
    this.message_storage.saveMessage({ ...message });
  }

  async findMessagesForUser(userID: string): Promise<any> {
    return await this.message_storage.findMessagesForUser(userID);
  }

  private resolver() {
    this.message_storage = new RedisMessageStorage(this.redis.redisClient);
  }
}
