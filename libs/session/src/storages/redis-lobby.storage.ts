import Redis from 'ioredis';
import { LobbyInterface, TLobby } from '../contracts/lobby.interface';
import { LobbyData } from '../dto/lobby.dto';

const LOBBT_TTL = 24 * 60 * 60;

export class RedisLobbyStorage implements LobbyInterface {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  async get_lobby(lobby_id: string): Promise<LobbyData> {
    const data = await this.redis
      .multi()
      .call('JSON.GET', `lobby:${lobby_id}`, '$')
      .exec();
    if (data[0][1]) {
      return new LobbyData(
        JSON.parse(data[0][1] as string)[0] as unknown as TLobby,
      );
    }
    return null;
  }

  async set_lobby(lobby: TLobby): Promise<LobbyData> {
    await this.redis
      .multi()
      .call(
        `JSON.SET`,
        `lobby:${lobby.lobby_id}`,
        `$`,
        `${JSON.stringify(lobby)}`,
      )
      .expire(`lobby:${lobby.lobby_id}`, LOBBT_TTL)
      .exec();
    return await this.get_lobby(lobby.lobby_id);
  }

  async remove_lobby(lobby_id: string): Promise<void> {
    await this.redis.multi().call('JSON.DEL', `lobby:${lobby_id}`).exec();
  }
}
