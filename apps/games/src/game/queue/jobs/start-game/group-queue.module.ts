import { BullModule } from '@nestjs/bull';
import { Global, Module } from '@nestjs/common';
import { GameGroupProcessor } from './group-queue.process';
import { GameContainersEnum } from '@ws/session';
import { GamesPackModule } from '../../../../@redis/pack.module';
import { SessionGameService } from '../../../services/session.service';
import { QueueServicesModule } from '../../services/queue-service.module';

@Global()
@Module({
  imports: [
    BullModule.registerQueueAsync({
      name: GameContainersEnum.group,
    }),
    GamesPackModule,
    QueueServicesModule,
  ],
  controllers: [],
  providers: [GameGroupProcessor, SessionGameService],
  exports: [BullModule, QueueServicesModule],
})
export class GroupQueueModule {}
