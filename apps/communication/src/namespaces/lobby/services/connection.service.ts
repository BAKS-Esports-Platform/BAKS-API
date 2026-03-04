import { Injectable } from '@nestjs/common';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';
import { MembersLobbyService } from './members.service';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsInvitesService } from '@ws/session/main/session-invites.service';

@Injectable()
export class ConnectLobbyService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly inviteRedisService: WsInvitesService,
    private readonly notificationLobbyService: NotificationLobbyService,
    private readonly membersSessionService: MembersLobbyService,
  ) {}

  async connection(client: SocketWithSessionData): Promise<void> {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );
    if (session.data) {
      if (session?.lobby_id) {
        await this.return_lobby(client, session);
      }
      await this.return_lobby_invites(client, session);
    }
  }

  private async return_lobby_invites(
    client: SocketWithSessionData,
    session: SocketSessionData,
  ) {
    const invites = await this.inviteRedisService.get_invites(
      session.session_id,
    );

    if (invites.all_invites) {
      const session_ids = invites.all_invites.map((i) => i.from);
      const member_sessions = await this.sessionRedisService.getAllOnlineUser(
        session_ids as string[],
      );
      invites.set_from(member_sessions);

      return this.notificationLobbyService.my_invites(
        client,
        invites.all_invites,
      );
    }
  }

  private async return_lobby(
    client: SocketWithSessionData,
    session: SocketSessionData,
  ) {
    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);
    if (lobby) {
      const member_sessions = await this.sessionRedisService.getAllOnlineUser(
        lobby.members,
      );
      lobby.member_sessions = member_sessions;
      const with_sessions =
        await this.membersSessionService.set_members_session(lobby);
      client.join(lobby.lobby_id);
      return this.notificationLobbyService.my_lobby(client, with_sessions);
    }
    session.lobby_id = null;
    return await this.sessionRedisService.setSession(
      session.session_id,
      session.data,
    );
  }
}
