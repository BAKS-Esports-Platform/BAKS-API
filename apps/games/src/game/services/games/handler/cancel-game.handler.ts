import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PackRedisService } from '../../../../@redis/pack.service';
import { WsSessionService } from '@ws/session';
import { GamePackDto } from '../../../dto/pack/pack.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { RedisTransactionService } from 'apps/games/src/@redis/transaction.service';
import { NotificationService } from '../../notification/notification.service';

@Injectable()
export class CancelGameHandlerService {
  private readonly logger = new Logger(CancelGameHandlerService.name);
  constructor(
    private readonly redisTransactions: RedisTransactionService,
    private readonly packService: PackRedisService,
    private readonly session: WsSessionService,
    private readonly notification: NotificationService,
  ) {}

  public async cancelGameByPack(packId: string) {
    const pack = await this.packService.getPack(packId);
    if (!pack) {
      return false;
    }
    const sessions = await this.getPackSessions(pack);

    for (const session of sessions) {
      session.finish_game();
    }

    const updateData = await this.redisTransactions.updateCloseGameRedisData(
      sessions,
      pack,
    );

    if (!updateData) {
      this.logger.error('Cant update sessions.');
      throw new BadRequestException('Cant update sessions.');
    }
    this.notification.cancel_game_notification(sessions);
  }

  private async getPackSessions(
    pack: GamePackDto,
  ): Promise<SocketSessionData[]> {
    const sessions = await this.session.getSessions(pack.member_session_ids);

    if (sessions.length === 0) {
      this.logger.error('Pack member Sessions not found');
      throw new BadRequestException('Pack member Sessions not found');
    }

    return sessions;
  }
}
