import { AbstractEntity } from '@app/common';
import { Column, CreateDateColumn, Entity, Index } from 'typeorm';

export enum GameEventsEnum {
  RoundEnd = 'RoundEnd',
  BombPlant = 'BombPlant',
  BombDefuse = 'BombDefuse',
  Kill = 'Kill',
  PlayerDamage = 'PlayerDamage',
  GrenadeThrown = 'GrenadeThrown',
  UNKNOWN_EVENT = 'UnknownEvent',
}

@Entity('game_events')
export class GameEventEntity extends AbstractEntity {
  @Index('game_events_type_idx')
  @Column('enum', { enum: GameEventsEnum, nullable: false })
  type: GameEventsEnum;

  @Column('int', { nullable: false })
  round: number;

  @Index('game_events_game_server_id_idx')
  @Column('uuid', { nullable: false })
  gameServerId: string;

  @Column('varchar', { nullable: true, length: 120 })
  winnerTeam: string;

  @Column('varchar', { nullable: true, length: 100 })
  winnerTeamSide: string;

  @Index('game_events_player_steam_id_idx')
  @Column('varchar', { length: 33, nullable: true })
  playerSteamId: string;

  @Index('game_events_attacker_steam_id_idx')
  @Column('varchar', { length: 33, nullable: true })
  attackerSteamId: string;

  @Column('varchar', { length: 44, nullable: true })
  weapon: string;

  @Column('int', { nullable: true })
  hitmapNum: number;

  @Column('varchar', { length: 44, nullable: true })
  hitmap: string;

  @Column('int', { nullable: true })
  dmgHealth: number;

  @Column('int', { nullable: true })
  dmgArmor: number;

  @Column('varchar', { nullable: true, length: 100 })
  attackerTeam: string;

  @Index('game_events_attacked_steam_id_idx')
  @Column('varchar', { length: 33, nullable: true })
  attackedSteamId: string;

  @Index('game_events_assister_steam_id_idx')
  @Column('varchar', { length: 33, nullable: true })
  assisterSteamId: string;

  @Column('bool', { nullable: true })
  headshot: boolean;

  @Column('bool', { nullable: true })
  isFirstKill: boolean;

  @Column('bool', { nullable: true })
  revenge: boolean; // месть

  @Column('bool', { nullable: true })
  roundLastKill: boolean;

  @Column('bool', { nullable: true })
  noScope: boolean;

  @Column('bool', { nullable: true })
  thrusmoke: boolean;

  @Column('bool', { nullable: true })
  attackerBlind: boolean;

  @Column('bool', { nullable: true })
  attackeRinair: boolean;

  @Column('bool', { nullable: true })
  assistedFlash: boolean;

  @Column('jsonb', { nullable: true })
  additionalData: Record<string, string>;

  @CreateDateColumn()
  createdAt: Date
}
