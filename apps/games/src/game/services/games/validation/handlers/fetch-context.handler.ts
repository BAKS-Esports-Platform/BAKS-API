import { Injectable, BadRequestException } from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { WsSessionService } from '@ws/session';

@Injectable()
export class ValidationFetchContextHandler implements GameValidationHandler {
  constructor(private readonly session: WsSessionService) {}

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    if (context.session) {
      return context;
    }
    const session = await this.session.getSession(context.player.id);
    if (!session.data) {
      throw new BadRequestException('Session not found');
    }
    context.session = session;
    context.result = { sessions: [context.session] };
    return context;
  }
}
