import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';

@Injectable()
export class ValidationStreamHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationStreamHandler.name);
  constructor() {}

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    sessionContextValidate(context, this.logger);
    if (!context.session.steam_id) {
      throw new BadRequestException(
        `${context.session.data.nickname}, not steam connected`,
      );
    }
    return context;
  }
}
