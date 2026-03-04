import { BadRequestException, Logger } from '@nestjs/common';
import { GameValidationContext } from '../types/game-validation.type';

export function sessionContextValidate(
  context: GameValidationContext,
  logger: Logger,
): void {
  if (!context.session) {
    logger.error('Load validation context first');
    throw new BadRequestException('Context not found');
  }
}
