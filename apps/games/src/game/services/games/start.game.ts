import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import { GameContainersEnum } from '@ws/session';
import { SessionGameService } from '../session.service';
import { CancelGameService } from './cancel.game';
import { ESessionStatus } from '@ws/session/dto/session.dto';
import { GameValidationContext } from './validation/types/game-validation.type';
import { QueueStartGameJobData } from '../../queue/contracts/queue.contracts';

@Injectable()
export class GroupGameService {
  private readonly logger = new Logger(GroupGameService.name);
  constructor(
    @InjectQueue(GameContainersEnum.group) private readonly groupQueue: Queue,
    private readonly sessionService: SessionGameService,
    private readonly cancelService: CancelGameService,
  ) {}

  public async addGroupSession(session: GameValidationContext) {
    if (session?.result?.sessions.length === 0) {
      throw new BadRequestException('Session not found');
    }

    const jobData: QueueStartGameJobData = {
      sessions: session.result.sessions || [],
    };

    try {
      await this.sessionService.updateSessionsStatus(
        session.result.sessions,
        ESessionStatus.inQueue,
      );

      await this.groupQueue.add(jobData, {
        jobId: session.player.id,
        removeOnComplete: true,
        removeOnFail: true,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      });

      this.logger.log(
        `Successfully enqueued job for player ${session.player.id}`,
      );
      return { status: 'started', start: new Date() };
    } catch (error) {
      this.logger.error(
        `Failed to enqueue job for player ${session.player.id}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        `Failed to enqueue job for player ${session.player.id}`,
      );
    }
  }

  public async cancelGroupSession(context: GameValidationContext) {
    const job = await this.groupQueue.getJob(context.session?.data.id);
    if (job) {
      job.remove();
    }
    await this.cancelService.cancelStartByContext(context);
    return { status: 'canceled' };
  }
}
