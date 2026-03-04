import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';

@Injectable()
export class IsMemberGuard implements CanActivate {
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

    if (lobby.members.includes(session.data.id.toString())) {
      return true;
    }
    session.lobby_id = '';
    await this.session.setSession(session.session_id, session.data);
    throw new WsException({
      type: ErrorTypeEnum.ur_not_a_mamber,
      message: 'You are not a member.',
    });
  }
}
