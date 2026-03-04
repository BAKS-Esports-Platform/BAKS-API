import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { LobbyData } from '@ws/session/dto/lobby.dto';

@Injectable()
export class MembersLobbyService {
  constructor(private readonly sessionRedisService: WsSessionService) {}

  public async set_members_session(lobby: LobbyData): Promise<LobbyData> {
    const member_sessions = await this.sessionRedisService.getAllOnlineUser(
      lobby.members,
    );
    lobby.member_sessions = member_sessions;
    return lobby;
  }
}
