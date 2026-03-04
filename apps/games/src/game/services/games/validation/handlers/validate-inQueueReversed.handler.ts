import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';

@Injectable()
export class ValidationInQueueReversedHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationInQueueReversedHandler.name);
  constructor() {}

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    sessionContextValidate(context, this.logger);
    if (context.session.inGame()) {
      throw new BadRequestException(
        `${context.session.data.nickname}, The game has already begun`,
      );
    }

    if (!context.session.inQueue()) {
      throw new BadRequestException(
        `${context.session.data.nickname}, Not in queue`,
      );
    }
    return context;
  }
}
