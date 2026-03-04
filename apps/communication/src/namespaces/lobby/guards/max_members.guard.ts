import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { WsSessionService } from '@ws/session';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsInvitesService } from '@ws/session/main/session-invites.service';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';

@Injectable()
export class MaxMembersInLobbyGuard implements CanActivate {
  constructor(
    private readonly lobby: WsLobbyService,
    private readonly session: WsSessionService,
    private readonly invitesService: WsInvitesService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ws = context.switchToWs();
    const client = ws.getClient();
    const data = ws.getData();

    const session = await this.session.getSession(client.user_id.toString());

    const lobby_identity = data.identity || session.lobby_id;

    if (!lobby_identity) {
      throw new WsException({
        type: ErrorTypeEnum.lobby_not_found,
        message: 'Lobby not found.',
      });
    }

    const lobby = await this.lobby.get_lobby(lobby_identity);
    if (!lobby) {
      await this.remove_invite(session, lobby_identity);
      throw new WsException({
        type: ErrorTypeEnum.lobby_not_found,
        message: 'Lobby not found.',
        data: lobby_identity,
      });
    }

    if (lobby.canConnect()) {
      return true;
    }

    throw new WsException({
      type: ErrorTypeEnum.lobby_is_full,
      message: 'Lobby is full.',
      data: lobby_identity,
    });
  }

  private async remove_invite(session: SocketSessionData, identity: string) {
    const invite = await this.invitesService.get_invites(session.session_id);
    const invites = invite.get_invites_by_identity(identity);
    if (invites) {
      await this.invitesService.remove_invite_multiple(
        session.session_id,
        invites,
      );
    }
  }
}
