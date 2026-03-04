import { Injectable } from '@nestjs/common';
import { WsSessionService, SocketWithSessionData } from '@ws/session';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';
import { KickDto } from '../dto/kick.dto';
import { WsException } from '@nestjs/websockets';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';

@Injectable()
export class ChangeLobbyOwnerService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly notificationLobbyService: NotificationLobbyService,
  ) {}

  async change_owner(client: SocketWithSessionData, data: KickDto) {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );

    const new_owner = await this.sessionRedisService.getSession(data.user);

    if (!new_owner.data) {
      throw new WsException({
        type: ErrorTypeEnum.session,
        message: 'User not found.',
      });
    }

    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);

    if (!lobby.is_member(new_owner.session_id)) {
      throw new WsException({
        type: ErrorTypeEnum.session,
        message: 'User not found.',
      });
    }

    lobby.owner = new_owner.session_id;

    await this.lobbyRedisService.set_lobby(lobby.lobby);
    this.notificationLobbyService.new_owner_event(lobby);
  }
}
