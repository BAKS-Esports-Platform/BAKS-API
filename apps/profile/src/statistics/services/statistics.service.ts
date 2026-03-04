import { Injectable } from '@nestjs/common';
import { GameEventsRepository } from '../repositories/gameEvents.repository';
import { StatisticsAggs } from '../types/statisticsAggs.type';

@Injectable()
export class StatisticsService {
  constructor(private readonly gameEventsRepo: GameEventsRepository) {}

  async getStatisticsAggs(steamId: string): Promise<StatisticsAggs> {
    if (!steamId) {
      return {
        A: 0,
        D: 0,
        K: 0,
        KD: 0,
      };
    }

    const res = await this.gameEventsRepo.repository
      .createQueryBuilder()
      .where('"playerSteamId" = :steamId')
      .orWhere('"attackerSteamId" = :steamId')
      .orWhere('"attackedSteamId" = :steamId')
      .orWhere('"assisterSteamId" = :steamId')
      .select(
        'COUNT(*) FILTER(WHERE type = \'Kill\' AND "attackerSteamId" = :steamId )',
        'K',
      )
      .addSelect(
        'COUNT(*) FILTER(WHERE type = \'Kill\' AND "attackedSteamId" = :steamId )',
        'D',
      )
      .addSelect('COUNT(*) FILTER(WHERE "assisterSteamId" = :steamId )', 'A')
      .setParameters({ steamId })
      .getRawOne<Omit<StatisticsAggs, 'KD'>>();

    return {
      ...res,
      KD: +(res.K / res.D).toFixed(2),
    };
  }
}
