import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { WsSessionService } from '@ws/session';
import { EGamePackStatus } from '@app/common';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { EWaitType } from './wait.type';
import { PackRedisService } from '../../../../@redis/pack.service';
import { QueueWaitJobData } from '../../contracts/queue.contracts';
import { CancelGameService } from '../../../services/games/cancel.game';
import { NotificationService } from '../../../services/notification/notification.service';
import { GamePackDto } from '../../../../game/dto/pack/pack.dto';

@Processor('waitAccept')
export class WaitProcessor {
  private readonly logger = new Logger(WaitProcessor.name);

  constructor(
    private readonly session: WsSessionService,
    private readonly packRedisService: PackRedisService,
    private readonly cancelGameService: CancelGameService,
    private readonly notificationService: NotificationService,
  ) {}

  @Process({ concurrency: 1 })
  async handleTranscode(job: Job<QueueWaitJobData>): Promise<void> {
    const { identity: packId, type } = job.data;

    try {
      const pack = await this.packRedisService.getPack(packId);
      if (!pack) {
        this.logger.warn(`Pack not found: ${packId}`);
        return;
      }

      const acceptedStatus = pack.isAccepted();
      if (acceptedStatus.status) {
        this.logger.debug(`Pack ${packId} already accepted`);
        return;
      }

      const { accepted_sessions, declined_sessions } =
        await this.getFilteredSessions(
          acceptedStatus.accept_ids,
          acceptedStatus.decline_ids,
        );

      const actions = {
        [EWaitType.competitive]: this.handleCompetitiveAction.bind(this),
        [EWaitType.tournament]: this.handleTournamentAction.bind(this),
        default: async () => {
          this.logger.error(`Undefined pack type: ${type}`);
        },
      };

      await (actions[type] ?? actions.default)(
        declined_sessions,
        accepted_sessions,
        pack,
      );
    } catch (error) {
      this.logger.error(
        `Error processing job for pack ${packId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private async getFilteredSessions(acceptIds: string[], declineIds: string[]) {
    const allSessionIds = [...acceptIds, ...declineIds];
    const sessions = await this.session.getSessions(allSessionIds);

    const acceptIdsSet = new Set(acceptIds);
    const declineIdsSet = new Set(declineIds);

    const accepted_sessions = sessions.filter((session) =>
      acceptIdsSet.has(String(session.data.id)),
    );
    const declined_sessions = sessions.filter((session) =>
      declineIdsSet.has(String(session.data.id)),
    );

    return { accepted_sessions, declined_sessions };
  }

  private async handleCompetitiveAction(
    declinedSessions: SocketSessionData[],
    acceptedSessions: SocketSessionData[],
    pack: GamePackDto,
  ): Promise<void> {
    const cancelSessions: SocketSessionData[] = [];

    for (const declined of declinedSessions) {
      if (declined.inLobby) {
        const acceptedIndex = acceptedSessions.findIndex(
          (s) => s.lobby_id === declined.lobby_id,
        );
        if (acceptedIndex !== -1) {
          const canceled = acceptedSessions[acceptedIndex];
          pack.delete_members([canceled.session_id]);
          cancelSessions.push(canceled);
          acceptedSessions.splice(acceptedIndex, 1);
        }
      }
      pack.delete_members([declined.session_id]);
      cancelSessions.push(declined);
    }

    await this.processCancelSessions(cancelSessions);
    await this.processAcceptedSessions(acceptedSessions, pack);
    await this.updatePackStatus(pack, EGamePackStatus.gather);
  }

  private async handleTournamentAction(
    declinedSessions: SocketSessionData[],
    acceptedSessions: SocketSessionData[],
  ): Promise<void> {
    const allSessions = [...declinedSessions, ...acceptedSessions];
    if (allSessions.length === 0) {
      return;
    }

    await this.cancelGameService.cancelGameBySessions(allSessions);
    this.notificationService.decline_notify(allSessions.map((s) => s.data));
  }

  private async processCancelSessions(
    sessions: SocketSessionData[],
  ): Promise<void> {
    if (sessions.length === 0) {
      return;
    }
    await this.cancelGameService.cancelStartBySessions(sessions);
    this.notificationService.decline_notify(sessions.map((s) => s.data));
  }

  private async processAcceptedSessions(
    sessions: SocketSessionData[],
    pack: GamePackDto,
  ): Promise<void> {
    if (sessions.length === 0) {
      return;
    }
    pack.set_all_decline();
    this.notificationService.decline_back_to_queue(sessions.map((s) => s.data));
  }

  private async updatePackStatus(
    pack: GamePackDto,
    status: EGamePackStatus,
  ): Promise<void> {
    pack.data.status = status;
    await this.packRedisService.updatePack(pack.data);
  }
}
