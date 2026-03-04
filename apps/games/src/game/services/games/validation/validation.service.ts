import { Injectable } from '@nestjs/common';
import { ValidationFetchContextHandler } from './handlers/fetch-context.handler';
import { ValidationStreamHandler } from './handlers/validate-steam.handler';
import { UserEntity } from '@app/common';
import {
  GameValidationContext,
  GameValidationHandler,
  ValidateHandler,
} from './types/game-validation.type';
import { ValidationLobbyHandler } from './handlers/validate-lobby.handler';
import { ValidationInQueueHandler } from './handlers/validate-inQueue.handler';
import { ValidationPackHandler } from './handlers/validate-pack.handler';
import { ValidationInQueueReversedHandler } from './handlers/validate-inQueueReversed.handler';
import { ValidationPackCancelHandler } from './handlers/validate-packCancel.handler';
import { ValidationLobbyCancelHandler } from './handlers/validate-lobbyCancel.handler';

@Injectable()
export class GameValidationService {
  private readonly validationHandlers: Map<
    ValidateHandler,
    GameValidationHandler
  >;
  constructor(
    private readonly validationChain: ValidationFetchContextHandler,
    private readonly validationSteam: ValidationStreamHandler,
    private readonly validationLobby: ValidationLobbyHandler,
    private readonly validateInQueue: ValidationInQueueHandler,
    private readonly validatePack: ValidationPackHandler,
    private readonly validateQueueReversed: ValidationInQueueReversedHandler,
    private readonly validatePackCancel: ValidationPackCancelHandler,
    private readonly validationLobbyCancel: ValidationLobbyCancelHandler,
  ) {
    this.validationHandlers = new Map<ValidateHandler, GameValidationHandler>([
      [ValidateHandler.lobbyExist, this.validationLobby],
      [ValidateHandler.steamExist, this.validationSteam],
      [ValidateHandler.inQueue, this.validateInQueue],
      [ValidateHandler.validatePack, this.validatePack],
      [ValidateHandler.inQueueReversed, this.validateQueueReversed],
      [ValidateHandler.packCancel, this.validatePackCancel],
      [ValidateHandler.lobbyCancel, this.validationLobbyCancel],
    ]);
  }

  public async validateGame(user: UserEntity, handlers: ValidateHandler[]) {
    const uniqueHandlers = [...new Set(handlers)];

    const context: GameValidationContext = await this.validationChain.handle({
      player: user,
    });

    console.dir(user, { depth: 9 });

    for (const handlerKey of uniqueHandlers) {
      const handler = this.validationHandlers.get(handlerKey);
      await handler.handle(context);
    }
    return context;
  }

  public async validateInternal(
    context: GameValidationContext,
    handlers: ValidateHandler[],
  ): Promise<void> {
    const uniqueHandlers = [...new Set(handlers)];
    for (const handlerKey of uniqueHandlers) {
      const handler = this.validationHandlers.get(handlerKey);
      await handler.handle(context);
    }
  }
}
