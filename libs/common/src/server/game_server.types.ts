import { MapPullEnum } from '@ws/session/contracts/lobby.interface';

export type TGameServerType = {
  status: EGameServerRunStatus;
  currentPlayers: string;
  id: string;
  map: MapPullEnum;
  region: string;
  maxPlayers: string;
  payload: TGameServerPayload;
  mode: ConfigTypeEnum;
  pack?: string;
  team_score_first_team: string;
  team_score_second_team: string;
  process: boolean;
};

export type TGameServerDataForSave = Omit<TGameServerType, 'payload'> & {
  payload: string;
};

export type TGameServerPayload = {
  gameServerId: string;
  publicIps: TGameServersIps;
  password: string;
  region: string;
  error?: string;
};

export type TGameServersIps = {
  ipTcp: string;
  ipUdp: string;
  ipUdpTv: string;
};

export type TGameServerCredentials = Partial<
  Pick<TGameServerPayload, 'publicIps' | 'password' | 'error'>
>;

export enum EGameServerRunStatus {
  created = 'created',
  started = 'started',
  in_game = 'in_game',
  finished = 'finished',
}

export enum ConfigTypeEnum {
  deathmatch = 'deathmatch',
  competitive = 'competitive',
  knife = 'knife',
  live = 'live',
  warmup = 'warmup',
}
