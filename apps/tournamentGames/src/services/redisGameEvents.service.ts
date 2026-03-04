import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { RedisSubscriberService } from './redisSubscriber.service';
import { GamePackStatus, MatchStatusEnum } from '../enums/matchStatus.enum';
import { GPackType } from '../types';
import { TournamentsManager } from '../instances/tournamentsManager';
import { TournamentGamesRepository } from '../repositories/tournamentGames.repository';

@Injectable()
export class RedisGameEventsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(this.constructor.name);

  constructor(
    private readonly redisSubscriber: RedisSubscriberService,
    private readonly tournamentsManager: TournamentsManager,
    private readonly tournamentGamesRepo: TournamentGamesRepository,
  ) {}

  async onApplicationBootstrap() {
    this.handleRedisGameEvents().then(() =>
      this.logger.verbose('Listening redis events'),
    );
  }

  private async mapAndUpdateMatchFromPack(data: GPackType) {
    if (
      data.status === GamePackStatus.finish ||
      data.status === GamePackStatus.canceled
    ) {
      await this.updateGameFromPack(data).catch((e) => this.logger.error(e));

      this.logger.verbose(`Tournament game by id: ${data.match_id} finished!`);
      this.logger.verbose(`Try running next match!`);
      await this.tournamentsManager.runNextGameIfNeed(data.match_id);
    }

    if (data.status === GamePackStatus.ready && !data.server) {
      const map = (data.maps || []).find((el) => el.status === false)?.map;

      if (!map) return;
      this.tournamentGamesRepo.update({ id: data.match_id }, { map });
      this.logger.verbose(
        `Update map for tournament match by id: ${data.match_id}!`,
      );
    }
  }

  async handleRedisGameEvents() {
    const subPattern = 'pack:tournament:*';
    const redisSub = this.redisSubscriber.redisSub;
    const redis = this.redisSubscriber.redis.redisClient;

    redisSub.config('SET', 'notify-keyspace-events', 'AKE');

    // TODO: New version
    await this.redisSubscriber.psubscribe(subPattern);
    redisSub.on('pmessage', async (_, key, action) => {
      this.logger.verbose(`Event key: ${key}, action: ${action}`);

      if (action === 'del') return;
      const splitedKey = key.split(':').slice(1);

      const finalKey = splitedKey.join(':');
      const data = await this.redisSubscriber.getGamePackData(finalKey);

      await this.mapAndUpdateMatchFromPack(data);
    });

    // TODO: Old version
    // const keysForSubscribing = await redis.lrange(
    //   this.redisSubscriber.subscribedGamesKey,
    //   0,
    //   -1,
    // );

    // this.logger.verbose(`Keys for subscribe: ${keysForSubscribing.length}`);

    // for (const key of keysForSubscribing) {
    //   this.redisSubscriber.subscribe(key, false);
    // }
    // redisSub.on('message', async (key, action) => {
    //   this.logger.verbose(`Event key: ${key}, action: ${action}`);
    //   if (action === 'del') return;
    //   const splitedKey = key.split(':').slice(1);
    //   const finalKey = splitedKey.join(':');
    //   const data = await this.redisSubscriber.getGamePackData(finalKey);
    //   if (
    //     data.status === GamePackStatus.finish ||
    //     data.status === GamePackStatus.canceled
    //   ) {
    //     await Promise.all([
    //       this.redisSubscriber.unsubscribe(key),
    //       this.updateGameFromPack(data),
    //     ]).catch((err) => this.logger.error(err));

    //     this.logger.verbose(
    //       `Tournament game by id: ${data.match_id} finished!`,
    //     );
    //     this.logger.verbose(`Try running next match!`);
    //     await this.tournamentsManager.runNextGameIfNeed(data.match_id);
    //   }
    //   if (data.status === GamePackStatus.ready && !data.server) {
    //     const map = (data.maps || []).find((el) => el.status === false)?.map;
    //     if (!map) return;
    //     this.tournamentGamesRepo.update({ id: data.match_id }, { map });
    //     this.logger.verbose(
    //       `Update map for tournament match by id: ${data.match_id}!`,
    //     );
    //   }
    // });
  }

  private getUnacceptedTeam(ftpc: number, stpc: number, needCount: number) {
    let unacceptedTeam: 'all' | 'first' | 'second' = null;

    if (needCount !== ftpc) unacceptedTeam = 'first';

    if (needCount !== stpc && unacceptedTeam) unacceptedTeam = 'all';

    if (needCount !== stpc && !unacceptedTeam) unacceptedTeam = 'second';

    return unacceptedTeam;
  }

  private async updateGameFromPack(data: GPackType) {
    const match = await this.tournamentGamesRepo.findOne({ id: data.match_id });

    if (data.status === GamePackStatus.canceled) {
      const playersCount = data.first_team.members.length;

      const first_team_unaccept = data.first_team.members.filter(
        (el) => !el.accept,
      ).length;

      const second_team_unaccept = data.second_team.members.filter(
        (el) => !el.accept,
      ).length;

      match.status = MatchStatusEnum.canceled;

      const unacceptedTeam = this.getUnacceptedTeam(
        first_team_unaccept,
        second_team_unaccept,
        playersCount,
      );

      switch (unacceptedTeam) {
        case 'first':
          match.second_team.score = 1;
          match.status = MatchStatusEnum.finished;
          break;
        case 'second':
          match.first_team.score = 1;
          match.status = MatchStatusEnum.finished;
        default:
          break;
      }
    } else {
      match.gameServerId = data.server ? data.server.split(':')[0] : null;
      match.first_team.score = +data.first_team.score;
      match.second_team.score = +data.second_team.score;
      match.status = MatchStatusEnum.finished;
    }

    await this.tournamentGamesRepo.update(
      {
        id: data.match_id,
        tournament_id: data.tournament_id,
      },
      match,
    );
  }
}
