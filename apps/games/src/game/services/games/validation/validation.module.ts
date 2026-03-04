import { Module } from '@nestjs/common';
import { SessionModule } from '@ws/session';
import { ValidationFetchContextHandler } from './handlers/fetch-context.handler';
import { GameValidationService } from './validation.service';
import { ValidationStreamHandler } from './handlers/validate-steam.handler';
import { ValidationLobbyHandler } from './handlers/validate-lobby.handler';
import { ValidationInQueueHandler } from './handlers/validate-inQueue.handler';
import { ValidationPackHandler } from './handlers/validate-pack.handler';
import { GamesPackModule } from '../../../../@redis/pack.module';
import { ValidationInQueueReversedHandler } from './handlers/validate-inQueueReversed.handler';
import { ValidationPackCancelHandler } from './handlers/validate-packCancel.handler';
import { ValidationLobbyCancelHandler } from './handlers/validate-lobbyCancel.handler';

@Module({
  imports: [SessionModule, GamesPackModule],
  providers: [
    ValidationPackHandler,
    ValidationLobbyHandler,
    ValidationStreamHandler,
    ValidationInQueueHandler,
    ValidationPackCancelHandler,
    ValidationLobbyCancelHandler,
    ValidationFetchContextHandler,
    ValidationInQueueReversedHandler,
    GameValidationService,
  ],
  exports: [GameValidationService],
})
export class ValidationModule {}
