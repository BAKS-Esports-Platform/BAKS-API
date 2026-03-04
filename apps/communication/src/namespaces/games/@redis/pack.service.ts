import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_SHARD } from './constants/redis.constants';
import { GamePackDto } from '../dto/pack/pack.dto';
import { TGamePack } from '@app/common';

const PACK_TTL = 24 * 60 * 60;

@Injectable()
export class PackRedisService {
  constructor(private readonly redis: RedisClient) {}

  async getPack(pack_id: string): Promise<GamePackDto> {
    const data = await this.redis.redisClient
      .multi()
      .call('JSON.GET', `${PACK_SHARD}${pack_id}`, '$')
      .exec();
    if (data[0][1]) {
      const _pack = JSON.parse(data[0][1] as string);
      return new GamePackDto(_pack[0] as TGamePack);
    }
    return null;
  }

  async setPack(pack: TGamePack): Promise<GamePackDto> {
    await this.redis.redisClient
      .multi()
      .call(
        `JSON.SET`,
        `${PACK_SHARD}${pack.identity}`,
        `$`,
        `${JSON.stringify(pack)}`,
      )
      .expire(`${PACK_SHARD}${pack.identity}`, PACK_TTL)
      .exec();
    return await this.getPack(pack.identity);
  }

  async update_pack(pack: TGamePack): Promise<void> {
    await this.redis.redisClient
      .multi()
      .call(
        `JSON.SET`,
        `${PACK_SHARD}${pack.identity}`,
        `$`,
        `${JSON.stringify(pack)}`,
      )
      .expire(`${PACK_SHARD}${pack.identity}`, PACK_TTL)
      .exec();
  }

  async removePack(pack_id: string): Promise<void> {
    await this.redis.redisClient
      .multi()
      .call('JSON.DEL', `${PACK_SHARD}${pack_id}`)
      .exec();
  }
}
