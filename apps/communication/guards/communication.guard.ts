import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';

@Injectable()
export class CommunicationWsGuard implements CanActivate {
  constructor(private readonly session: WsSessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ws = context.switchToWs();
    const data = ws.getData();
    const client = ws.getClient() as SocketWithSessionData;

    if (!data?.to) {
      throw new WsException({
        type: ErrorTypeEnum.bad_request,
        message: 'Invalid request data.',
      });
    }

    if (client.user_id === +data.to) {
      throw new WsException({
        type: ErrorTypeEnum.forbidden,
        message: 'You cannot interact with with yourself.',
      });
    }

    const check_communication = await this.crossCheck(
      client.user_id.toString(),
      data.to,
    );
    if (check_communication.status) {
      return true;
    }

    delete check_communication.status;
    throw new WsException(check_communication);
  }

  private async crossCheck(session_id: string, user_id: string) {
    const current_user_session = await this.session.getSession(session_id);
    if (!current_user_session.data) {
      return {
        status: false,
        type: ErrorTypeEnum.session,
        message: 'Please reconnect to socket.',
      };
    }
    const check = { status: true, type: '', message: '' };

    const blacklist_check = current_user_session.checkBlacklist(+user_id);
    if (blacklist_check) {
      check.status = false;
      check.type = ErrorTypeEnum.forbidden;
      check.message = 'You cannot interact with a blacklisted user.';
      return check;
    }
    const forbiden_communication =
      current_user_session.checkCommunication(+user_id);
    if (forbiden_communication) {
      check.status = false;
      check.type = ErrorTypeEnum.forbidden;
      check.message = 'You cannot interact with user.';
      return check;
    }
    return check;
  }
}
