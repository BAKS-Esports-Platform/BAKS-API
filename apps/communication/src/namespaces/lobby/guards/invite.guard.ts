import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';

@Injectable()
export class InviteLobbyGuard implements CanActivate {
  constructor(private readonly session: WsSessionService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ws = context.switchToWs();
    const data = ws.getData();

    const invited_session = await this.session.getSession(data.to);
    if (!invited_session.isOnline) {
      throw new WsException({
        type: ErrorTypeEnum.cant_invite_offline_user,
        message: 'User offline.',
      });
    }

    if (invited_session?.lobby_id) {
      throw new WsException({
        type: ErrorTypeEnum.in_lobby,
        message: 'User is already in the lobby.',
        data: invited_session.session_id,
      });
    }
    return true;
  }
}
