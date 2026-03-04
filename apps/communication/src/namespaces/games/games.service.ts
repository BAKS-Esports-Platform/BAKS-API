import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { PackRedisService } from './@redis/pack.service';
import { ESessionStatus } from '@ws/session/dto/session.dto';

@Injectable()
export class GamesService {
  constructor(
    private readonly session: WsSessionService,
    private readonly packRedis: PackRedisService,
  ) {}

  async restoreGameSearch(
    session: SocketSessionData,
  ): Promise<SocketSessionData> {
    if (!session.data.pack) {
      return session;
    }
    const pack = await this.packRedis.getPack(session.data.pack);
    if (!pack?.sessionExist?.(session.session_id)) {
      session.data.pack = null;
      session.data.status = ESessionStatus.free;
      await this.session.setSession(session.session_id, session.data);
      return session;
    }
    return session;
  }
}
