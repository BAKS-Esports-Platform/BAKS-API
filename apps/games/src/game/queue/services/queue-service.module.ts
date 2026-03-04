import { Module } from '@nestjs/common';
import { GamesPackModule } from '../../../@redis/pack.module';
import { PackService } from '../services/pack.service';
import { SessionGameService } from '../../services/session.service';
import { GameReadyService } from '../../services/games/ready.game';
import { WaitQueueModule } from '../jobs/wait/wait-queue.module';

@Module({
  imports: [GamesPackModule, WaitQueueModule],
  providers: [PackService, SessionGameService, GameReadyService],
  exports: [PackService, GameReadyService],
})
export class QueueServicesModule {}
