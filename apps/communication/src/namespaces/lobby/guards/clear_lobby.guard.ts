import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';

@Injectable()
export class ClearLobbyGuard implements CanActivate {
  constructor(
    private readonly session: WsSessionService,
    private readonly lobby: WsLobbyService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient();
    const session = await this.session.getSession(client.user_id.toString());
    if (!session.data) {
      throw new WsException({
        type: ErrorTypeEnum.session,
        message: 'Session not Found.',
      });
    }
    
    if (session.lobby_id && session.lobby_id.length > 0) {
      const lobby = await this.lobby.get_lobby(session.lobby_id);
      if (!lobby) {
        session.lobby_id = '';
        await this.session.setSession(session.session_id, session.data);
        return true;
      }
      throw new WsException({
        type: ErrorTypeEnum.leave_lobby,
        message: 'Leave lobby first.',
      });
    }
    return true;
  }
}
