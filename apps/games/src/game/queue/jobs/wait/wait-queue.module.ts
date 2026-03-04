import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { WaitProcessor } from './wait-queue.process';
import { SessionModule } from '@ws/session';
import { GamesPackModule } from '../../../../@redis/pack.module';
import { CancelGameService } from '../../../services/games/cancel.game';
import { SessionGameService } from '../../../services/session.service';
import { NotificationService } from '../../../services/notification/notification.service';
import { CancelGameHandlerService } from '../../../services/games/handler/cancel-game.handler';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'waitAccept',
    }),
    GamesPackModule,
    SessionModule,
  ],
  providers: [
    WaitProcessor,
    CancelGameService,
    CancelGameHandlerService,
    SessionGameService,
    NotificationService,
  ],
  exports: [BullModule],
})
export class WaitQueueModule {}
