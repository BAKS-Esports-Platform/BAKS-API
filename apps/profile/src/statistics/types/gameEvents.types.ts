import { GameEventsEnum } from '../entities/gameEvent.entity';

export type GameEventType = {
  type: GameEventsEnum;
  [key: string]: any;
};

export type RoundEndEvent = {
  round: number;
  winner: string;
  winnerTeamName: string;
  reason: string;
  message: string;
  gameServerId: string;
};

export type BombDefuseEvent = {
  round: number;
  playerSteamId: string;
  gameServerId: string;
};

export type BombPlantEvent = BombDefuseEvent;

export type GrenadeThrownEvent = BombDefuseEvent & { weapon: string };

export type PlayerDamageEvent = {
  gameServerId: string;
  round: number;
  attackerSteamId: string;
  attackerTeam: string | number;
  weapon: string;

  attackedSteamId: string;
  dmgHealth: number;
  dmgArmor: number;
  hitmap: string;
  hitmapNum: number;
};

export type PlayerKillEvent = PlayerDamageEvent & {
  headshot: boolean;
  revenge: boolean;
  roundLastKill: boolean;
  noScope: boolean;
  thrusmoke: boolean;
  attackerBlind: boolean;
  attackeRinair: boolean;
  isFirstKill: boolean;
  assistedFlash: boolean;
  assisterSteamId: string;
};
