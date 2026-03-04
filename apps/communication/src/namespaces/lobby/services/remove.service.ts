import { Injectable } from '@nestjs/common';
import { WsSessionService, SocketWithSessionData } from '@ws/session';
import { LobbyData } from '@ws/session/dto/lobby.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';

@Injectable()
export class RemoveLobbyService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly notificationLobbyService: NotificationLobbyService,
  ) {}

  public async remove_lobby(client: SocketWithSessionData) {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );
    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);

    client.leave(lobby?.lobby_id);

    this.notificationLobbyService.i_left_from_my_l(client);

    return this.soft_remove(lobby, session);
  }

  public async soft_remove(lobby: LobbyData, session: SocketSessionData) {
    this.notificationLobbyService.tell_friends_that_im_not_in_the_lobby(
      session.session_id,
      session.frindlistRooms(),
    );
    if (lobby?.members.length > 1 && lobby?.owner == session.session_id) {
      return await this.leave_and_swap_owner(lobby, session);
    }
    if (lobby?.owner == session.data.id.toString()) {
      return await this.only_remove_lobby(lobby, session);
    }
    return await this.only_leave_lobby(lobby, session);
  }

  private async leave_and_swap_owner(
    lobby: LobbyData,
    session: SocketSessionData,
  ) {
    lobby.leave_and_change_owner(session.data.id);
    this.notificationLobbyService.leave_member_event(lobby, session.session_id);
    this.notificationLobbyService.new_owner_event(lobby);
    session.lobby_id = '';
    await this.update_lobby(lobby);
    return await this.update_session(session);
  }

  private async only_remove_lobby(
    lobby: LobbyData,
    session: SocketSessionData,
  ) {
    session.lobby_id = '';
    await this.lobbyRedisService.remove_lobby(lobby.lobby_id);
    return await this.update_session(session);
  }

  private async only_leave_lobby(lobby: LobbyData, session: SocketSessionData) {
    lobby.leave(session.data.id);
    session.lobby_id = '';
    this.notificationLobbyService.leave_member_event(lobby, session.session_id);
    await this.update_session(session);
    return await this.update_lobby(lobby);
  }

  /////// UTILS \\\\\\\

  private async update_session(session: SocketSessionData) {
    await this.sessionRedisService.setSession(session.session_id, session.data);
  }

  private async update_lobby(lobby: LobbyData) {
    await this.lobbyRedisService.set_lobby(lobby.lobby);
  }
}
