import { BullModule } from '@nestjs/bull';
import { Global, Module } from '@nestjs/common';
import { QueuesEnum } from './enums/queues.enum';
import { TournamentMatchesQueueService } from './services/tournamentMatchesQueue.service';

@Global()
@Module({
  imports: [
    BullModule.registerQueue({
      name: QueuesEnum.TOURNAMENT_MATCHES_RUN,
      settings: {
        stalledInterval: 1000,
      },
      defaultJobOptions: {
        removeOnComplete: true,
        attempts: 3,
        backoff: 3 * 60 * 1000,
      },
    }),
  ],
  controllers: [],
  providers: [TournamentMatchesQueueService],
  exports: [BullModule],
})
export class BullQueueModule {}
