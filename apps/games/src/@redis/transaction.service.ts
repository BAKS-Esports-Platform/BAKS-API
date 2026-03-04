import { Injectable, Logger } from '@nestjs/common';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { RedisClient } from '@ws/session/redis/redis.client';
import { PACK_HEAP } from './constants/redis.constants';
import { RedisCommand } from '@ws/session/contracts/system.interface';
import { GamePackDto } from '../game/dto/pack/pack.dto';

@Injectable()
export class RedisTransactionService {
  private readonly logger = new Logger(RedisTransactionService.name);

  constructor(private readonly redis: RedisClient) {}

  public async updateCloseGameRedisData(
    sessions: SocketSessionData[],
    pack: GamePackDto,
  ): Promise<boolean> {
    if (!sessions || !pack) {
      this.logger.error('Invalid input data', { sessions, pack });
      return false;
    }

    const commands: RedisCommand[] = [
      ...this.buildSessionCommands(sessions),
      ['zrem', PACK_HEAP, pack.pack_identity],
      ['del', pack.pack_full_identity],
    ];

    try {
      await this.redis.redisClient.multi(commands).exec();
      return true;
    } catch (e) {
      this.logger.error('Failed to update Redis data', {
        error: e instanceof Error ? e.message : String(e),
        pack,
        sessionCount: sessions.length,
        sessionIds: sessions.slice(0, 3).map((s) => s.session_id),
      });
      return false;
    }
  }

  private buildSessionCommands(sessions: SocketSessionData[]): RedisCommand[] {
    return sessions.map((session) => [
      'hset',
      `session:${session.session_id}`,
      'pack',
      JSON.stringify(session.data.pack),
      'status',
      session.data.status,
    ]);
  }
}
