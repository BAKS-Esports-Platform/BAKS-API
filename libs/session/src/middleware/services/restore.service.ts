import { Injectable } from '@nestjs/common';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { WsSessionService } from '@ws/session/main/session.service';

@Injectable()
export class RestoreMiddlewareService {
  constructor(
    private readonly session: WsSessionService,
    private readonly lobby: WsLobbyService,
  ) {}

  public async restore(
    session_id: string,
    rid: string,
  ): Promise<null | { session: SocketSessionData }> {
    const session = await this.session.getSession(rid);
    if (session.data && session.data.session_id === session_id) {
      return { session: session };
    }
    return null;
  }
}
