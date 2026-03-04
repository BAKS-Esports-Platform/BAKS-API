import { Injectable } from '@nestjs/common';
import { QueueJobBeginData } from './queue/contracts/queue.contracts';
import { TStage } from '@app/common';
import { UpdateStageGameService } from './services/games/update_stage.game';
import { DebateGameService } from './services/games/debate.game';
import { PackHeapRedisService } from '../@redis/pack-heap.service';

@Injectable()
export class GamesService {
  constructor(
    private readonly beginService: DebateGameService,
    private readonly updateStageService: UpdateStageGameService,
    private readonly packHeapService: PackHeapRedisService,
  ) {}

  async deletePackHeap(packId: string) {
    await this.packHeapService.delete_pack_from_heap(packId);
  }

  async startDebate(data: QueueJobBeginData) {
    return await this.beginService.startDebate(data);
  }

  async update_stage(
    stage: TStage & { pack_id: string; freeMapCount: number },
  ) {
    await this.updateStageService.updateStage(stage);
  }
}
