import { OnQueueFailed, Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { GameContainersEnum } from '@ws/session';
import { ConfigService } from '@nestjs/config';
import { EGamePackStatus } from '@app/common';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { PackHeapRedisService } from '../../../../@redis/pack-heap.service';
import { PackRedisService } from '../../../../@redis/pack.service';
import { QueueStartGameJobData } from '../../contracts/queue.contracts';
import { GameReadyService } from '../../../services/games/ready.game';
import { SessionGameService } from '../../../services/session.service';
import { PackService } from '../../services/pack.service';
import { GamePackDto } from 'apps/games/src/game/dto/pack/pack.dto';

@Processor(GameContainersEnum.group)
export class GameGroupProcessor {
  private readonly logger = new Logger(GameGroupProcessor.name);
  private readonly READY_PACK_COUNT: number;

  constructor(
    private readonly config: ConfigService,
    private readonly packService: PackService,
    private readonly gameSession: SessionGameService,
    private readonly packRedisService: PackRedisService,
    private readonly gameReadyService: GameReadyService,
    private readonly packHeapService: PackHeapRedisService,
  ) {
    this.READY_PACK_COUNT = this.validateReadyPackCount();
  }

  private validateReadyPackCount(): number {
    const count = Number(this.config.get('READY_PACK_COUNT'));
    if (isNaN(count) || count <= 0) {
      this.logger.error('Invalid READY_PACK_COUNT configuration');
      throw new Error('Invalid READY_PACK_COUNT configuration');
    }
    return count;
  }

  @Process({ concurrency: 1 })
  async handleSearchPack(job: Job<QueueStartGameJobData>) {
    try {
      const { sessions } = job.data;
      if (!sessions?.length) {
        this.logger.warn('No sessions provided in job data');
        return false;
      }

      const sessionIds = sessions.map((session) => String(session.data.id));

      console.dir(sessions, { depth: 9 });

      const pack = await this.findOrCreatePack(sessions);

      if (!pack) {
        this.logger.warn(
          `Failed to find or create pack for sessions: ${sessionIds}`,
        );
        return false;
      }

      await this.processPackAssignment(sessions, pack);
      return true;
    } catch (error) {
      this.logger.error(
        `Error processing job ${job.id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  @OnQueueFailed()
  async handleJobFailed(
    job: Job<QueueStartGameJobData>,
    error: Error,
  ): Promise<void> {
    this.logger.error('Job failed');
    // Сбросить поиск
  }

  private async findOrCreatePack(
    sessions: QueueStartGameJobData['sessions'],
  ): Promise<GamePackDto> {
    const minPackLength = 0;
    const maxPackLength = this.READY_PACK_COUNT - sessions.length;

    const heap = await this.packHeapService.getRangeHeap(
      minPackLength,
      maxPackLength,
    );

    if (!heap.length) {
      return await this.createPack(sessions, null);
    }

    return await this.packService.addToPack(heap, sessions);
  }

  private async processPackAssignment(
    sessions: QueueStartGameJobData['sessions'],
    pack: GamePackDto,
  ) {
    await this.gameSession.updateSessionPackValue(sessions, pack.pack_identity);

    await this.packHeapService.incrPackCount(
      pack.pack_identity,
      sessions.length,
    );

    if (!pack.isReady()) {
      return await this.packRedisService.updatePack(pack.data);
    }

    pack.data.status = EGamePackStatus.agreement;
    await this.packRedisService.updatePack(pack.data);
    return await this.gameReadyService.ready(pack);
  }

  private async createPack(sessions: SocketSessionData[], name: string | null) {
    try {
      const pack = await this.packService.createPackWithSessions(
        sessions,
        name,
      );
      if (!pack) {
        this.logger.error(
          `Failed to create pack for sessions: ${sessions.map((session) => session.data.nickname)}`,
        );
        return null;
      }
      return pack;
    } catch (error) {
      this.logger.error(`Error creating pack: ${error.message}`, error.stack);
      throw error;
    }
  }
}
