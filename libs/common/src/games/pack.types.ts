import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import { SocketSessionData } from '@ws/session/dto/session.data';

export type TGamePack = {
  identity: string;
  first_team: TTeam;
  second_team: TTeam;
  status: EGamePackStatus;
  start_debate: Date;
  stage: TStage;
  maps: TMaps[];
  server: string;
  match_id?: string;
  tournament_id?: number;
};

export class TGamePackCreateDto {
  public pack: TGamePack;
  constructor(
    packIdentity: string,
    teamName: string,
    sessions: SocketSessionData[],
  ) {
    const maps = Object.values(MapPullEnum);
    this.pack = {
      maps: maps.map((map) => {
        return {
          map: map,
          status: false,
          team: null,
        };
      }),
      identity: packIdentity,
      status: EGamePackStatus.gather,
      start_debate: null,
      stage: null,
      server: null,
      first_team: {
        name: teamName,
        leader: sessions[0].session_id ?? String(sessions[0].data.id),
        members: sessions.map((session) => {
          return {
            session: session?.session_id ?? String(sessions[0].data.id),
            steam_id: session?.steam_id ?? session.data.steam_id,
            accept: false,
          };
        }),
      },
      second_team: {
        name: null,
        leader: '',
        members: [],
      },
    };
  }
}

export type TStage = {
  team: EStageTeam;
  start: Date;
  position: number;
};

export enum EStageTeam {
  first = 'first',
  second = 'second',
  server = 'server',
}

export type TMaps = {
  map: MapPullEnum;
  status: boolean;
  team: EStageTeam;
};

export type TTeam = {
  name: string;
  leader: string;
  score?: string;
  members: TMember[];
};

export type TMember = {
  session: string;
  steam_id: string;
  accept: boolean;
  score?: TScore;
};

export type TScore = {
  K: string;
  D: string;
  A: string;
};

export type TDtoOptionsClass = {
  max_team_count: number;
};

export type THeapData = {
  name: string;
  count: number;
};

export type TAcceptedArray = {
  status: boolean;
  accept_ids: string[];
  decline_ids: string[];
};

export enum EGamePackStatus {
  gather = 'gather',
  agreement = 'agreement',
  ready = 'ready',
  debate = 'debate',
  finish = 'finish',
  canceled = 'canceled',
}
