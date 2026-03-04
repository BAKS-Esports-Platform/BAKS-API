import { Injectable } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import { RedisLobbyStorage } from '../storages/redis-lobby.storage';
import { LobbyInterface, TLobby } from '../contracts/lobby.interface';
import { LobbyData } from '../dto/lobby.dto';

@Injectable()
export class WsLobbyService implements LobbyInterface {
  private lobby_storage: LobbyInterface;

  constructor(public readonly redis: RedisClient) {
    this.resolver();
  }

  async get_lobby(lobby_id: string): Promise<LobbyData> {
    return await this.lobby_storage.get_lobby(lobby_id);
  }

  async set_lobby(lobby: TLobby): Promise<LobbyData> {
    return await this.lobby_storage.set_lobby(lobby);
  }

  async remove_lobby(lobby_id: string): Promise<void> {
    await this.lobby_storage.remove_lobby(lobby_id);
  }

  private resolver() {
    this.lobby_storage = new RedisLobbyStorage(this.redis.redisClient);
  }
}
