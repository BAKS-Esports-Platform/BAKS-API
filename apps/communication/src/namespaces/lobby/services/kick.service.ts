import { Injectable } from '@nestjs/common';
import { WsSessionService, SocketWithSessionData } from '@ws/session';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';
import { KickDto } from '../dto/kick.dto';
import { WsException } from '@nestjs/websockets';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { LobbyData } from '@ws/session/dto/lobby.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { LOBBY_NAMESPACE } from '../constants/lobby.constants';
import { RemoveLobbyService } from './remove.service';

@Injectable()
export class KickLobbyService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly notificationLobbyService: NotificationLobbyService,
    private readonly removeLobbyService: RemoveLobbyService,
    private readonly OnGateway: OnGateway,
  ) {}

  async kick_from_lobby(client: SocketWithSessionData, data: KickDto) {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );
    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);

    const kickable = await this.sessionRedisService.getSession(data.user);

    if (!kickable.data || lobby.lobby_id !== kickable.lobby_id) {
      throw new WsException({
        type: ErrorTypeEnum.bad_request,
        message: 'Invalid User.',
      });
    }
    await this.kick_from_lobby_session(lobby, kickable);

    this.notificationLobbyService.leave_member_event(
      lobby,
      kickable.session_id,
    );

    this.notificationLobbyService.kick_event(
      kickable.session_id,
      lobby.lobby_id,
    );

    this.notificationLobbyService.tell_friends_that_im_not_in_the_lobby(
      kickable.session_id,
      kickable.frindlistRooms(),
    );
  }

  async kick_after_disconnect(session: SocketSessionData): Promise<void> {
    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);
    if (lobby) {
      await this.removeLobbyService.soft_remove(lobby, session);
    }
  }

  private async kick_from_lobby_session(
    lobby: LobbyData,
    kick: SocketSessionData,
  ) {
    lobby.leave(kick.data.id);
    await this.kick_from_lobby_room(kick.session_id, lobby.lobby_id);
    await this.lobbyRedisService.set_lobby(lobby.lobby);
    kick.lobby_id = null;
    await this.sessionRedisService.setSession(kick.session_id, kick.data);
  }

  //перенести
  private async kick_from_lobby_room(room_id: string, lobby_id: string) {
    this.OnGateway.server
      .of(LOBBY_NAMESPACE)
      .in(room_id)
      .socketsLeave(lobby_id);
  }
}
