import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GameEventEntity, GameEventsEnum } from '../entities/gameEvent.entity';
import { Repository } from 'typeorm';
import {
  BombDefuseEvent,
  BombPlantEvent,
  GameEventType,
  GrenadeThrownEvent,
  PlayerDamageEvent,
  PlayerKillEvent,
  RoundEndEvent,
} from '../types/gameEvents.types';

@Injectable()
export class GameEventsRepository {
  constructor(
    @InjectRepository(GameEventEntity)
    public readonly repository: Repository<GameEventEntity>,
  ) {}

  async saveEvents(events: GameEventType[]) {
    await this.repository.save(events.map(this.mapEventToCreate));
  }

  private mapEventToCreate(event: GameEventType): Partial<GameEventEntity> {
    const { type, ...other } = event;

    switch (type) {
      case GameEventsEnum.BombDefuse: {
        const { gameServerId, playerSteamId, round, ...meta } =
          other as BombDefuseEvent;
        return {
          type,
          gameServerId,
          playerSteamId,
          round,
          additionalData: meta,
        };
      }
      case GameEventsEnum.RoundEnd: {
        const { gameServerId, winner, winnerTeamName, round, ...meta } =
          other as RoundEndEvent;
        return {
          type,
          gameServerId,
          winnerTeamSide: winner,
          winnerTeam: winnerTeamName,
          round,
          additionalData: meta,
        };
      }
      case GameEventsEnum.BombPlant: {
        const { gameServerId, playerSteamId, round =0, ...meta } =
          other as BombPlantEvent;
        return {
          type,
          gameServerId,
          playerSteamId,
          round,
          additionalData: meta,
        };
      }
      case GameEventsEnum.Kill: {
        const evData = other as PlayerKillEvent;
        return {
          gameServerId: evData.gameServerId,
          attackedSteamId: evData.attackedSteamId,
          assistedFlash: evData.assistedFlash,
          assisterSteamId: evData.assisterSteamId,
          attackerBlind: evData.attackerBlind,
          attackeRinair: evData.attackeRinair,
          attackerSteamId: evData.attackerSteamId,
          attackerTeam: evData.attackerTeam as string,
          dmgArmor: evData.dmgArmor,
          dmgHealth: evData.dmgHealth,
          headshot: evData.headshot,
          hitmap: evData.hitmap,
          hitmapNum: evData.hitmapNum,
          round: evData.round,
          isFirstKill: evData.isFirstKill,
          noScope: evData.noScope,
          revenge: evData.revenge,
          roundLastKill: evData.roundLastKill,
          thrusmoke: evData.thrusmoke,
          type,
          weapon: evData.weapon,
        };
      }

      case GameEventsEnum.PlayerDamage: {
        const evData = other as PlayerDamageEvent;
        return {
          gameServerId: evData.gameServerId,
          attackedSteamId: evData.attackedSteamId,
          attackerSteamId: evData.attackerSteamId,
          attackerTeam: evData.attackerTeam as string,
          dmgArmor: evData.dmgArmor,
          dmgHealth: evData.dmgHealth,
          hitmap: evData.hitmap,
          hitmapNum: evData.hitmapNum,
          round: evData.round,
          type,
          weapon: evData.weapon,
        };
      }
      case GameEventsEnum.GrenadeThrown: {
        const { gameServerId, playerSteamId, round, weapon, ...meta } =
          other as GrenadeThrownEvent;

        return {
          type,
          gameServerId,
          playerSteamId,
          round,
          weapon,
          additionalData: meta,
        };
      }

      default:
        return {
          type: GameEventsEnum.UNKNOWN_EVENT,
          additionalData: other,
        };
    }
  }
}
