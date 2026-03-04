import { Injectable, Logger } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { Redis } from 'ioredis';
import { GPackType } from '../types';

@Injectable()
export class RedisSubscriberService {
  private readonly logger = new Logger(RedisSubscriberService.name);

  private readonly keyPrefix = '__keyspace@0__:';

  public readonly redisSub: Redis;

  constructor(public readonly redis: RedisClient) {
    this.redisSub = this.redis.redisClient.duplicate();
  }

  private logSubscribing(key: string) {
    this.logger.verbose(`Subscribed to key: ${key}`);
  }

  private logUnsubscribing(key: string) {
    this.logger.verbose(`Unsubscribing key: ${key}`);
  }

  public readonly subscribedGamesKey = 'tournament_games_subscribed';

  async psubscribe(key: string) {
    await this.redisSub.psubscribe(this.keyPrefix + key, (err) => {
      if (err) {
        this.logger.error('Error in subscring to key');
        this.logger.error(err);
        return;
      }
      this.logSubscribing(key);
    });

    return this.redisSub;
  }

  async subscribe(key: string, push = true): Promise<Redis> {
    const finalKey = `${push ? this.keyPrefix : ''}${key}`;

    if (push) this.redis.redisClient.lpush(this.subscribedGamesKey, finalKey);

    await this.redisSub.subscribe(finalKey, (err) => {
      if (err) {
        this.logger.error('Error in subscring to key');
        this.logger.error(err);
        return;
      }
      this.logSubscribing(key);
    });

    return this.redisSub;
  }

  async unsubscribe(key: string) {
    // TODO
    await this.redisSub.unsubscribe(key);
    await this.redis.redisClient.lrem(this.subscribedGamesKey, 5, key);

    this.logUnsubscribing(key);
  }

  async getGamePackData(pack: string): Promise<GPackType> {
    const needFields: Array<keyof GPackType> = [
      'status',
      'match_id',
      'tournament_id',
      'first_team',
      'server',
      'second_team',
      'maps',
    ];

    return this.redis.redisClient
      .call('JSON.GET', pack, ...needFields)
      .then((res) => JSON.parse(res as string));
  }
}
