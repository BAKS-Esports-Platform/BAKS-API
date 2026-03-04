import { Injectable } from '@nestjs/common';
import { RedisClient } from '@ws/session/redis/redis.client';
import { SERVER_NAME } from './constants/redis.constants';
import { GameServerRedis } from '../dto/server/server.dto';
import { TGameServerType } from '@app/common/server/game_server.types';
const SERVER_TTL = 10 * 60 * 60;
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
  constructor(private readonly redis: RedisClient) {}

  async getServer(identity: string): Promise<GameServerRedis> {
    const data = await this.redis.redisClient
      .hmget(`${SERVER_NAME}:${identity}`, ...fields)
      .then(this.mapServers);
    if (!data) {
      return null;
    }
    return new GameServerRedis(data);
  }

  async updateServer(identity: string, payload: TGameServerType) {
    await this.redis.redisClient
      .multi()
      .hset(
        `${SERVER_NAME}:${identity}`,
        'status',
        payload.status,
        'currentPlayers',
        payload.currentPlayers,
        'id',
        payload.id,
        'map',
        payload.map,
        'region',
        payload.region,
        'maxPlayers',
        payload.maxPlayers,
        'payload',
        JSON.stringify(payload.payload),
        'mode',
        payload.mode,
      )
      .expire(`session:${identity}`, SERVER_TTL)
      .exec();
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
