import { Injectable } from '@nestjs/common';
import { SocketWithSessionData } from '@ws/session/contracts';
import { AuthGatewayService } from '@ws/session/gateway/auth-gateway.service';
import { WsSessionService } from '@ws/session/main/session.service';
import { v4 as uuidv4 } from 'uuid';
import { ESessionStatus, SocketSessionDto } from '@ws/session/dto/session.dto';
import { WsSessionSystemService } from '@ws/session/main/session-system.service';

@Injectable()
export class SessionMiddlewareService {
  constructor(
    private readonly authServie: AuthGatewayService,
    private readonly session: WsSessionService,
    private readonly sessionSystemService: WsSessionSystemService,
  ) {}

  public async auth(client: SocketWithSessionData) {
    const auth = await this.authServie.authSocket(client);
    if (!auth) {
      return null;
    }
    const restore_session = await this.session.getSession(auth.id.toString());
    if (restore_session.isOnline) {
      return { session: restore_session, auth: auth };
    }

    const session = await this.authServie.craeteSession({
      ...auth,
      connected: true,
      session_id: uuidv4(),
      lobby: null,
      pack: restore_session.data ? restore_session.data.pack : null,
      status: restore_session.data
        ? restore_session.data.status
        : ESessionStatus.free,
    });
    this.sessionSystemService.incrOnline();
    return { session: session, auth: auth };
  }

  public async setSession(id: string, data: SocketSessionDto) {
    await this.session.setSession(id, data);
  }
}
