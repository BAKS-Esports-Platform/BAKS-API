import { Injectable } from '@nestjs/common';
import { QueueJobBeginData } from '../../queue/contracts/queue.contracts';
import { TStage } from '@app/common';
import { DebateGameService } from './debate.game';

@Injectable()
export class UpdateStageGameService {
  constructor(private readonly debateService: DebateGameService) {}

  public async updateStage(
    stage: TStage & { pack_id: string; freeMapCount: number },
  ) {
    const queue = await this.debateService.debateQueue.getJob(
      `${stage.pack_id}:${stage.position}`,
    );

    if (queue) {
      await queue.remove();
    }

    if (stage.freeMapCount === 1) {
      return;
    }

    stage.position += 1;
    const payload: QueueJobBeginData = {
      pack: stage.pack_id,
      stage: stage.position,
    };
    await this.debateService.startDebate(payload);
  }
}
