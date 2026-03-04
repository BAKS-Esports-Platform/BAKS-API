import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';

@Injectable()
export class IsOwnerGuard implements CanActivate {
  constructor(
    private readonly lobby: WsLobbyService,
    private readonly session: WsSessionService,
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
    const lobby = await this.lobby.get_lobby(session.lobby_id);

    if (!lobby) {
      throw new WsException({
        type: ErrorTypeEnum.lobby_not_found,
        message: 'Lobby not found.',
      });
    }

    if (lobby.owner !== session.session_id.toString()) {
      throw new WsException({
        type: ErrorTypeEnum.forbidden,
        message: 'You have no permissions.',
      });
    }
    return true;
  }
}
