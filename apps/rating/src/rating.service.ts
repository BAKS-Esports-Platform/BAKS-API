import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { RatingRepository } from './repository/rating.repository';
import { ELO_CONSTANTS } from './@helpers/variables/elo-constants';
import { CalculateEloParams } from './dto/calculate.dto';
import MatchResult from '@app/common/data-types/enums/match-result.enum';
import { RatingEntity } from '@app/common/models/rating.entity';
import { NotificationService } from './services/notification.service';
import { NotifyRatingDto } from './dto/notify.dto';
import { WsSessionService } from '@ws/session';
import { HistoryRpc, RATING_DEF_CONST, UserEntity } from '@app/common';
import { RpcRatingService } from './@rpc/rpc.service';

@Injectable()
export class RatingService {
  constructor(
    @InjectQueue('match-results') private readonly matchResultsQueue: Queue,
    private readonly ratingRepository: RatingRepository,
    private readonly rpcRating: RpcRatingService,
    private readonly notification: NotificationService,
    private readonly session: WsSessionService,
  ) {}

  async create(user: UserEntity) {
    return await this.ratingRepository.create(RATING_DEF_CONST.CREATE(user));
  }

  async addMatchResultToQueue(paramsDto: CalculateEloParams) {
    return await this.matchResultsQueue.add(paramsDto, {
      removeOnComplete: true,
    });
  }

  async updateElo(paramsDto: CalculateEloParams) {
    const { winners, losers } = paramsDto;
    const allUserIds = [...winners, ...losers];
    const ratingToUpdate =
      await this.ratingRepository.findUsersWithRatingByIds(allUserIds);
    for (const rate of ratingToUpdate) {
      const isWinner = winners.includes(rate.user.id);
      const result = isWinner ? MatchResult.win : MatchResult.lose;
      const opponentIds = isWinner ? losers : winners;
      const opponentRatings = await this.getOpponentRatings(
        opponentIds,
        ratingToUpdate,
      );
      const EA = this.calculateExpectedScore(rate.elo, opponentRatings);
      const newRating = this.calculateNewRating(
        rate.elo,
        EA,
        result,
        rate.streak,
      );
      rate.last_operation = newRating.newElo - rate.elo;
      rate.elo = newRating.newElo;
      rate.streak = newRating.newStreak;
    }

    const data = await this.ratingRepository.saveUsersRatings(ratingToUpdate);
    // перенести
    if (!data) {
      return null;
    }

    const session_ids = paramsDto.losers
      .concat(paramsDto.winners)
      .map((e) => String(e));
    const sessions = await this.session.getSessions(session_ids);

    for (const session of sessions) {
      session.finish_game();
      const rating = data.find((e) => +e.user.id == +session.data.id);
      if (rating) {
        session.data.elo = String(rating.elo);
      }
    }

    await this.session.setMultipleSessions(sessions);

    //  перенести end
    const notification_payload: NotifyRatingDto = {
      result: data.map((res) => {
        return {
          id: String(res.user.id),
          result: res.last_operation > 0 ? MatchResult.win : MatchResult.lose,
          before_rating:
            res.last_operation > 0
              ? String(res.elo - res.last_operation)
              : String(res.elo + Math.abs(res.last_operation)),
          after_rating: String(res.elo),
        };
      }),
    };
    this.notification.rating_colculated(notification_payload);

    this.rpcRating.emitEvent('history', HistoryRpc.UPDATE_RATING_HISTORY, {
      uuid: paramsDto.uuid,
      data: data,
    });
    return data;
  }

  private async getOpponentRatings(
    ids: number[],
    users: RatingEntity[],
  ): Promise<number[]> {
    const opponents = users.filter((rate) => ids.includes(rate.user.id));
    return opponents.map((opponent) => opponent.elo);
  }

  private calculateExpectedScore(
    userElo: number,
    opponentElo: number[],
  ): number {
    const averageOpponentElo =
      opponentElo.reduce((a, b) => a + b, 0) / opponentElo.length;
    return 1 / (1 + Math.pow(10, (averageOpponentElo - userElo) / 4000));
  }

  private calculateNewRating(
    userElo: number,
    expectedScore: number,
    result: MatchResult,
    streak: number,
  ): { newElo: number; newStreak: number } {
    const SA = result === MatchResult.win ? 1 : 0;
    const W =
      1 +
      Math.tanh(0.5 * streak) +
      (1 - Math.tanh(0.5 * streak)) * (1 - Math.exp(-0.1 * streak));
    const K = this.determineKFactor(userElo);
    const calculatedElo = Math.round(userElo + K * W * (SA - expectedScore));
    const newElo = calculatedElo < 0 ? 0 : calculatedElo;
    const newStreak = result === MatchResult.win ? streak + 1 : 0;
    return { newElo, newStreak };
  }

  private determineKFactor(elo: number): number {
    if (elo >= ELO_CONSTANTS.DIVISIONS.S2) return ELO_CONSTANTS.K_FACTORS.S;
    if (elo >= ELO_CONSTANTS.DIVISIONS.A3) return ELO_CONSTANTS.K_FACTORS.A;
    if (elo >= ELO_CONSTANTS.DIVISIONS.B2) return ELO_CONSTANTS.K_FACTORS.B;
    return ELO_CONSTANTS.K_FACTORS.C;
  }
}
