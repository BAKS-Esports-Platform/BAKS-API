import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_SHARD } from './constants/redis.constants';
import { ConfigService } from '@nestjs/config';
import type { TGamePack } from '@app/common';
import { GamePackDto } from '../game/dto/pack/pack.dto';

const PACK_TTL = 24 * 60 * 60;

@Injectable()
export class PackRedisService {
  private readonly logger = new Logger(PackRedisService.name);
  constructor(
    private readonly config: ConfigService,
    private readonly redis: RedisClient,
  ) {}

  async getPack(packId: string): Promise<GamePackDto | null> {
    const key = `${PACK_SHARD}${packId}`;

    try {
      const result = await this.redis.redisClient.call('JSON.GET', key, '$');
      if (!result) {
        return null;
      }

      const pack = JSON.parse(result as string)[0] as TGamePack;
      return new GamePackDto(pack, {
        max_team_count: this.config.get('READY_PACK_COUNT'),
      });
    } catch (error) {
      this.logger.error(
        `Failed to get pack ${packId} from Redis: ${error.message}`,
      );
      throw new InternalServerErrorException(
        `Failed to retrieve pack from Redis: ${error.message}`,
      );
    }
  }

  async setPack(pack: TGamePack): Promise<GamePackDto> {
    const key = `${PACK_SHARD}${pack.identity}`;

    try {
      await this.redis.redisClient
        .multi()
        .call('JSON.SET', key, '$', JSON.stringify(pack))
        .expire(key, PACK_TTL)
        .exec();
    } catch (error) {
      this.logger.error(
        `Failed to set pack in Redis ${pack.identity}: ${error.message}`,
      );
      throw new InternalServerErrorException(
        `Failed to set pack in Redis: ${error.message}`,
      );
    }
    return new GamePackDto(pack, {
      max_team_count: this.config.get('READY_PACK_COUNT'),
    });
  }

  async updatePack(pack: TGamePack): Promise<void> {
    const key = `${PACK_SHARD}${pack.identity}`;

    try {
      await this.redis.redisClient
        .multi()
        .call('JSON.SET', key, '$', JSON.stringify(pack))
        .expire(key, PACK_TTL)
        .exec();
    } catch (error) {
      this.logger.error(
        `Failed to update pack ${pack.identity}: ${error.message}`,
      );
      throw new InternalServerErrorException(
        `Failed to update pack in Redis: ${error.message}`,
      );
    }
  }

  async removePack(packId: string): Promise<void> {
    const key = `${PACK_SHARD}${packId}`;

    try {
      await this.redis.redisClient.del(key);
    } catch (error) {
      this.logger.error(`Failed to remove pack ${packId}: ${error.message}`);
      throw new InternalServerErrorException(
        `Failed to remove pack from Redis: ${error.message}`,
      );
    }
  }
}
