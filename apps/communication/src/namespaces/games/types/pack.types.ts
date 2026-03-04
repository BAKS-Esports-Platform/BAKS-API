import { EGamePackStatus, TGamePack, TScore, type TMaps } from '@app/common';
import { TGameServerCredentials } from '@app/common/server/game_server.types';

export type TClientPackStatus = {
  status: EGamePackStatus;
  accept: boolean;
  accepted: number;
};

export type TGameServer = {
  pack: string;
  server: {
    server_id: string;
  };
};

// lobby
export type TransformPackData = {
  identity: string;
  first_team: TTransformTeam;
  second_team: TTransformTeam;
  status: EGamePackStatus;
  maps: TMaps[];
  server_credentials: TGameServerCredentials;
} & Pick<TGamePack, 'start_debate' | 'stage'>;

export type TTransformTeam = {
  name: string;
  leader: string;
  score?: string;
  members: TTransformMember[];
};

export type TTransformMember = {
  session: string;
  nickname: string;
  elo: string;
  //rating: number;
  steam_id: string;
  avatar: string;
  accept: boolean;
  score?: TScore;
};
// end lobby
