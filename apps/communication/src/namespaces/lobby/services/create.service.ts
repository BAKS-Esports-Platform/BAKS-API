import { Injectable } from '@nestjs/common';
import { WsSessionService, SocketWithSessionData } from '@ws/session';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';
import { TLobby } from '@ws/session/contracts/lobby.interface';
import { CreateLobbyDto } from '../dto/create.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreateLobbyService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly notificationLobbyService: NotificationLobbyService,
  ) {}

  async create_lobby(client: SocketWithSessionData, data: CreateLobbyDto) {
    const owner = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );

    const lobby: TLobby = {
      lobby_id: uuidv4(),
      name: `team_${client.nickname}`,
      owner: `${client.user_id}`,
      members: [client.user_id.toString()],
      type: data.type,
    };

    const craeted_lobby = await this.lobbyRedisService.set_lobby(lobby);
    owner.lobby_id = craeted_lobby.lobby_id;
    client.join(owner.lobby_id);
    await this.sessionRedisService.setSession(owner.session_id, owner.data);
    craeted_lobby.member_sessions = [owner.saftyData()];
    this.notificationLobbyService.tell_friends_that_im_in_the_lobby(
      owner.session_id,
      owner.frindlistRooms(),
    );
    this.notificationLobbyService.my_lobby(client, craeted_lobby);
  }
}
