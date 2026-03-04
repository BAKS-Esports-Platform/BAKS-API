import Redis from 'ioredis';
import {
  ConversationInterface,
  WsConvesaionInterface,
} from '../contracts/message.interface';

const CONVERSATION_TTL = 24 * 60 * 60;

export class RedisConversationStorage implements WsConvesaionInterface {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }
  async getAllConversation(
    user_id: string | number,
  ): Promise<ConversationInterface[]> {
    const keys = new Set();
    let nextIndex = 0;
    do {
      const [nextIndexAsStr, results] = await this.redis.scan(
        nextIndex,
        'MATCH',
        `conversation:${user_id}_*`,
        'COUNT',
        '100',
      );
      nextIndex = parseInt(nextIndexAsStr, 10);
      results.forEach((s) => keys.add(s));
    } while (nextIndex !== 0);
    const commands = [];
    keys.forEach((key) => {
      commands.push(['hmget', key, 'user_id', 'status', 'unread']);
    });
    return await this.redis
      .multi(commands)
      .exec()
      .then((results) => {
        return results
          .map(([err, conversation]) =>
            err ? undefined : this.mapSession(conversation as any),
          )
          .filter((v) => !!v);
      });
  }

  async getConversationData(
    conversation_id: string,
  ): Promise<ConversationInterface> {
    const data = await this.redis
      .hmget(`conversation:${conversation_id}`, 'user_id', 'status', 'unread')
      .then(this.mapSession);
    return data;
  }

  async setConversation(
    conversation_id: string,
    data: ConversationInterface,
  ): Promise<void> {
    await this.redis
      .multi()
      .hset(
        `conversation:${conversation_id}`,
        'user_id',
        data.user_id.toString(),
        'status',
        data.status.toString(),
        'unread',
        data.unread.toString(),
      )
      .expire(`conversation:${conversation_id}`, CONVERSATION_TTL)
      .exec();
  }

  async removeAllConversations(user_id?: string): Promise<void> {
    const keys = new Set();
    let nextIndex = 0;
    do {
      const [nextIndexAsStr, results] = await this.redis.scan(
        nextIndex,
        'MATCH',
        `conversation:${user_id ? user_id + '_*' : '*'}`,
        'COUNT',
        '100',
      );
      nextIndex = parseInt(nextIndexAsStr, 10);
      results.forEach((s) => keys.add(s));
    } while (nextIndex !== 0);
    const set_to_arr = Array.from(keys);
    if (set_to_arr.length > 0) {
      await this.redis
        .multi()
        .del(set_to_arr as string[])
        .exec();
    }
  }

  private mapSession([user_id, status, unread]) {
    return user_id
      ? {
          user_id: +user_id,
          status: status === 'true',
          unread: unread === 'true',
        }
      : undefined;
  }
}
