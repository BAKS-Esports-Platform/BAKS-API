import Redis from 'ioredis';
import { WsSessions } from '../contracts';
import { SocketSessionDto } from '../dto/session.dto';
import { SocketSessionData } from '../dto/session.data';
import { combine_query } from '@app/common';

const SESSION_TTL = 24 * 60 * 60;

const fields = [
  'id',
  'nickname',
  'avatar',
  'connected',
  'friendlist',
  'blacklist',
  'blocked',
  'session_id',
  'lobby',
  'steam_id',
  'pack',
  'elo',
  'status',
  'integrity',
];
const fields_short = [
  'id',
  'nickname',
  'avatar',
  'lobby',
  'connected',
  'steam_id',
  'elo',
  'status',
  'integrity',
];

function map_fields(_fields: string[], data: string[]) {
  const _data = {};
  for (const [index, field] of _fields.entries()) {
    _data[field] = data[index];
    const actions = {
      friendlist: () => {
        _data['friendlist'] = _data['friendlist']
          ? _data['friendlist'].split(',')
          : [];
      },
      blacklist: () => {
        _data['blacklist'] = _data['blacklist']
          ? _data['blacklist'].split(',')
          : [];
      },
      blocked: () => {
        _data['blocked'] = _data['blocked'] ? _data['blocked'].split(',') : [];
      },
      connected: () => {
        _data['connected'] = _data['connected'] === 'true';
      },
      default: () => true,
    };
    (actions[field] || actions['default'])();
  }
  return _data;
}

export class RedisSessionStorage implements WsSessions {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  async getSession(identity: string): Promise<SocketSessionData> {
    const data = await this.redis
      .hmget(`session:${identity}`, ...fields)
      .then(this.mapSession);
    return new SocketSessionData(data as unknown as SocketSessionDto);
  }

  async getSessions(identitys: string[]): Promise<SocketSessionData[]> {
    if (!identitys.length) {
      return [];
    }

    const commands = identitys.map((key) => [
      'hmget',
      `session:${key}`,
      ...fields,
    ]);

    try {
      const results = await this.redis.multi(commands).exec();
      const sessions = results
        .map(([err, session], index) => {
          if (err || !session) {
            return null;
          }
          return new SocketSessionData(
            this.mapSession(session) as SocketSessionDto,
          );
        })
        .filter((s): s is SocketSessionData => s !== null);

      return sessions;
    } catch (e) {
      return [];
    }
  }

  async setSession(identity: any, payload: SocketSessionDto) {
    await this.redis
      .multi()
      .hset(
        `session:${identity}`,
        combine_query<SocketSessionDto>(fields, payload),
      )
      .expire(`session:${identity}`, SESSION_TTL)
      .exec();
  }

  async setMultipleSessions(payload: SocketSessionData[]) {
    try {
      const multi = this.redis.multi();
      payload.forEach((session) => {
        multi.hset(
          `session:${session.data.id}`,
          combine_query<SocketSessionDto>(fields, session.data),
        );
      });
      await multi.exec();
    } catch (error) {
      throw new Error(`Failed to save sessions: ${error.message}`);
    }
  }

  async removeSession() {
    const keys = new Set();
    let nextIndex = 0;
    do {
      const [nextIndexAsStr, results] = await this.redis.scan(
        nextIndex,
        'MATCH',
        'session:*',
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

  async getAllOnlineUser(identitys: string[]) {
    const commands = [];
    identitys.forEach((key) => {
      commands.push(['hmget', `session:${key}`, ...fields_short]);
    });
    const data = await this.redis
      .multi(commands)
      .exec()
      .then((results) => {
        return results
          .map(([err, session]) =>
            err ? undefined : this.mapSessionOnline(session as any),
          )
          .filter((v) => !!v);
      });
    return data;
  }

  private mapSession(_fields) {
    if (!_fields[0]) {
      return undefined;
    }
    return map_fields(fields, _fields);
  }

  private mapSessionOnline(_fields) {
    if (!_fields[0]) {
      return undefined;
    }
    return map_fields(fields_short, _fields);
  }
}
