import { Injectable } from '@nestjs/common';
import { WsSessions } from '../contracts';
import { RedisSessionStorage } from '../storages/redis.storage';
import { RedisClient } from '../redis/redis.client';
import { SocketSessionDto } from '../dto/session.dto';
import { SocketSessionData } from '../dto/session.data';

@Injectable()
export class WsSessionService {
  private storage: WsSessions;

  constructor(public readonly redis: RedisClient) {
    this.resolver();
  }

  public async getSession(id: string | number): Promise<SocketSessionData> {
    return await this.storage.getSession(String(id));
  }

  public async getSessions(ids: string[]): Promise<SocketSessionData[]> {
    if (ids.length === 0) {
      return [];
    }
    return await this.storage.getSessions(ids);
  }

  public async setSession(id: string, payload: SocketSessionDto) {
    return await this.storage.setSession(id, payload);
  }

  public async setMultipleSessions(payload: SocketSessionData[]) {
    return await this.storage.setMultipleSessions(payload);
  }

  public async removeSession() {
    await this.storage.removeSession();
  }
  public async getAllOnlineUser(ids: string[]) {
    return await this.storage.getAllOnlineUser(ids);
  }

  private resolver() {
    this.storage = new RedisSessionStorage(this.redis.redisClient);
  }
}
