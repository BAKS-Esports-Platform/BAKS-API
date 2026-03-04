import { SocketSessionData } from '@ws/session/dto/session.data';
import {
  type TTransformTeam,
  type TransformPackData,
} from '../../types/pack.types';
import { EGamePackStatus, type TGamePack, type TTeam } from '@app/common';
import { TGameServerCredentials } from '@app/common/server/game_server.types';

export class GameLobbyDto {
  private readonly TData: TransformPackData = {
    maps: [],
    identity: '',
    stage: null,
    start_debate: null,
    first_team: {
      name: '',
      leader: '',
      score: null,
      members: [],
    },
    second_team: {
      name: '',
      leader: '',
      score: null,
      members: [],
    },
    status: EGamePackStatus.agreement,
    server_credentials: null,
  };

  constructor(
    private readonly data: TGamePack,
    private readonly sessions: SocketSessionData[],
  ) {
    this.TData.identity = this.data.identity;
    this.TData.first_team = this.transform_team(this.data.first_team);
    this.TData.second_team = this.transform_team(this.data.second_team);
    this.TData.maps = this.data.maps;
    this.TData.start_debate = this.data.start_debate;
    this.TData.stage = this.data.stage;
    this.TData.maps = this.data.maps;
    this.TData.status = this.data.status;
  }

  get lobby_data(): TransformPackData {
    return this.TData;
  }

  get pack_data(): TGamePack {
    return this.data;
  }

  set lobby_status(value: EGamePackStatus) {
    this.TData.status = value;
    this.data.status = value;
  }

  get lobby_status() {
    return this.TData.status;
  }

  get server_identity() {
    if (!this.isServerStarted()) {
      return null;
    }
    return this.data.server;
  }

  set server_credentials(value: TGameServerCredentials) {
    this.TData.server_credentials = value;
  }

  public isServerStarted(): boolean {
    return !!this.data.server;
  }

  private transform_team(team: TTeam): TTransformTeam {
    const data: TTransformTeam = {
      name: team.name,
      leader: team.leader,
      score: team?.score,
      members: [],
    };

    for (const member of team.members) {
      const session = this.sessions.find(
        (s) => s.session_id === member.session,
      );
      if (session) {
        data.members.push({
          session: session.session_id,
          steam_id: session.steam_id,
          avatar: session.data.avatar,
          accept: member.accept,
          nickname: session.data.nickname,
          score: member?.score,
          elo: session.data.elo,
        });
      }
    }

    return data;
  }
}
