export type GameServerPublicIps = {
  ipTcp: string;
  ipUdp: string;
  ipUdpTv: string;
};

export type ExternalServerStatusBoolean = {
  status: boolean;
};

export type ExternalServerResponse = {
  message: string;
  payload?: unknown;
} & ExternalServerStatusBoolean;

export type ExternalServerStatusPayload = {
  name: string;
  ports: string[];
  status: string;
};

export type ExternalServerStatus = {
  payload: ExternalServerStatusPayload[];
} & ExternalServerStatusBoolean;

export type GameServerIps = {
  ipTcp: string;
  ipUdp: string;
  ipUdpTv: string;
};

export type GameServerPayload = {
  gameServerId: string;
  password: string;
  publicIps: GameServerIps;
};

export type ExternalServerGameStartResponse = {
  payload: GameServerPayload;
  message?: string;
} & ExternalServerStatusBoolean;

export type ExternalServerGameStopResponse = {
  message?: string;
} & ExternalServerStatusBoolean;

export type ExternalServerConfigStatusPayload = {
  id: string;
  createdAt: string;
  data: string;
  description: string;
  type: string;
  active: boolean;
};

export type ExternalServerConfigStatus = {
  payload: ExternalServerConfigStatusPayload;
} & ExternalServerStatusBoolean;

export type DoneExternalCallback = (result: ExternalServerResponse) => void;
export type DoneExternalGameStartCallback = (
  result: ExternalServerGameStartResponse,
) => void;
export type DoneExternalGameStopCallback = (
  result: ExternalServerGameStopResponse,
) => void;

export type ExternalServelTokenResponse = {
  message: string;
} & ExternalServerStatusBoolean;
