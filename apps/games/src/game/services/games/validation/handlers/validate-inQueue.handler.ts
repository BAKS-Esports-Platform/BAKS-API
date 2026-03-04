import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';

@Injectable()
export class ValidationInQueueHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationInQueueHandler.name);
  constructor() {}

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    sessionContextValidate(context, this.logger);
    if (context.session.inQueue()) {
      throw new BadRequestException(
        `${context.session.data.nickname}, Already in queue`,
      );
    }
    return context;
  }
}
