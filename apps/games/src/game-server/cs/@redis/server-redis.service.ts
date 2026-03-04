import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { REDIS_SERVER_KEY } from './constants/redis.constants';
import { GameServerRedis } from './dto/server.dto';
import { TGameServerDataForSave } from '@app/common/server/game_server.types';
import { combine_query } from '@app/common';

const fields = [
  'status',
  'currentPlayers',
  'id',
  'map',
  'region',
  'maxPlayers',
  'payload',
  'mode',
  'team_score_first_team',
  'team_score_second_team',
  'process',
];

@Injectable()
export class ServerRedisService {
  constructor(public readonly redis: RedisClient) {}

  async getServers(identitys: string[]) {
    const commands = [];
    identitys.forEach((key) => {
      commands.push(['hmget', `${REDIS_SERVER_KEY}:${key}`, ...fields]);
    });
    const data = await this.redis.redisClient
      .multi(commands)
      .exec()
      .then((results) => {
        return results
          .map(([err, servers]) =>
            err ? undefined : this.mapServers(servers as any),
          )
          .filter((v) => !!v);
      });
    return data;
  }

  async getServer(identity: string): Promise<GameServerRedis> {
    const data = await this.redis.redisClient
      .hmget(`${REDIS_SERVER_KEY}:${identity}`, ...fields)
      .then(this.mapServers);
    if (!data) {
      return null;
    }
    return new GameServerRedis(data);
  }

  async setServer(identity: string, data: TGameServerDataForSave) {
    await this.redis.redisClient.hset(
      `server:${identity}`,
      combine_query<TGameServerDataForSave>(fields, data),
    );
  }

  private mapServers([
    status,
    currentPlayers,
    id,
    map,
    region,
    maxPlayers,
    payload,
    mode,
    team_score_first_team,
    team_score_second_team,
    process,
  ]) {
    return mode
      ? {
          status,
          currentPlayers,
          id,
          map,
          region,
          maxPlayers,
          payload: JSON.parse(payload),
          mode,
          team_score_first_team,
          team_score_second_team,
          process: process === 'true',
        }
      : undefined;
  }
}
