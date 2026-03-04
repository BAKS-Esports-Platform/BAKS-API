import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DebateQueueModule } from './jobs/debate/debate-queue.module';
import { GroupQueueModule } from './jobs/start-game/group-queue.module';
import { WaitQueueModule } from './jobs/wait/wait-queue.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: configService.get('REDIS_URL'),
      }),
    }),
    GroupQueueModule,
    WaitQueueModule,
    DebateQueueModule,
  ],
  providers: [],
  exports: [GroupQueueModule, WaitQueueModule, DebateQueueModule],
})
export class QueueModule {}
