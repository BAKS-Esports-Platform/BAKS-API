import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { CompetitiveStatData } from '../dto/server/competitive_stat.dto';

const STAT_NAME = 'competitive';

@Injectable()
export class CompetitiveStatService {
  constructor(private readonly redis: RedisClient) {}

  async getServerStat(identity: string): Promise<CompetitiveStatData> {
    const data = await this.redis.redisClient
      .hgetall(`${STAT_NAME}:${identity}`)
      .then(this.mapCompetitive);
    return new CompetitiveStatData(data);
  }

  private mapCompetitive(data: any) {
    if (!data) {
      return undefined;
    }
    const score_map = {};
    for (const score in data) {
      const value = score.split(':');
      if (value.length < 2) {
        throw new Error('Invalid hash competitive key.');
      }
      if (score_map.hasOwnProperty(value[0])) {
        score_map[value[0]][value[1]] = data[score];
        continue;
      }
      score_map[value[0]] = {
        [value[1]]: data[score],
      };
    }
    if (Object.keys(score_map).length) {
      return score_map;
    }
    return undefined;
  }
}
