import Redis from 'ioredis';
import {
  SingleMessageInterface,
  WsMessageInterface,
} from '../contracts/message.interface';

const CONVERSATION_TTL = 24 * 60 * 60;

export class RedisMessageStorage implements WsMessageInterface {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  saveMessage(message: SingleMessageInterface): void {
    const value = JSON.stringify(message);
    this.redis
      .multi()
      .rpush(`messages:${message.from}`, value)
      .rpush(`messages:${message.to}`, value)
      .expire(`messages:${message.from}`, CONVERSATION_TTL)
      .expire(`messages:${message.to}`, CONVERSATION_TTL)
      .exec();
  }

  async findMessagesForUser(userID: string): Promise<any> {
    return await this.redis
      .lrange(`messages:${userID}`, 0, -1)
      .then((results) => {
        return results.map((result) => JSON.parse(result));
      });
  }
}
