import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';
import { PackRedisService } from 'apps/games/src/@redis/pack.service';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsSessionService } from '@ws/session';
import { GamePackDto } from '../../../../../game/dto/pack/pack.dto';

@Injectable()
export class ValidationPackHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationPackHandler.name);
  constructor(
    private readonly packService: PackRedisService,
    private readonly sessionService: WsSessionService,
  ) {}

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    sessionContextValidate(context, this.logger);

    if (!context?.result?.sessions?.length) {
      this.logger.debug('No sessions provided, skipping pack validation');
      return context;
    }

    const sessions = context.result.sessions;
    const pack = await this.getAndValidatePack(sessions);

    if (!pack) {
      await this.clearSessionPacks(sessions);
      this.logger.debug(`No valid pack found for sessions, cleared packs`);
      return context;
    }

    const sessionIds = sessions.map((s) => s.session_id);
    const areSessionsInSameTeam = pack.areSessionsInSameTeam(sessionIds);

    if (!areSessionsInSameTeam) {
      await this.clearSessionPacks(sessions);
      this.logger.warn(`Sessions not in same team: ${sessionIds.join(', ')}`);
      throw new InternalServerErrorException(
        `Sessions must belong to the same team`,
      );
    }

    this.logger.debug(
      `Sessions already in queue for pack ${pack.data.identity}`,
    );
    throw new BadRequestException(
      `Sessions already in queue for pack ${pack.data.identity}`,
    );
  }

  private async getAndValidatePack(
    sessions: SocketSessionData[],
  ): Promise<GamePackDto | null> {
    if (!sessions.length) {
      this.logger.warn('Empty sessions array provided to getAndValidatePack');
      return null;
    }

    const packIds = new Set(sessions.map((session) => session.data.pack));
    if (packIds.size > 1) {
      this.logger.error(`Multiple pack IDs found: ${[...packIds].join(', ')}`);
      throw new InternalServerErrorException(
        `All sessions must reference the same pack, found: ${[...packIds].join(', ')}`,
      );
    }

    const packId = packIds.values().next().value as string | undefined;
    if (!packId) {
      this.logger.debug('No pack ID found in sessions');
      return null;
    }

    const pack = await this.packService.getPack(packId);
    if (!pack) {
      this.logger.warn(`Pack not found for ID: ${packId}`);
    }

    return pack;
  }

  private async clearSessionPacks(
    sessions: SocketSessionData[],
  ): Promise<void> {
    if (!sessions.length) {
      this.logger.debug('No sessions to clear packs for');
      return;
    }

    sessions.forEach((session) => (session.data.pack = ''));

    try {
      await this.sessionService.setMultipleSessions(sessions);
      this.logger.debug(
        `Cleared pack for sessions: ${sessions.map((s) => s.session_id).join(', ')}`,
      );
    } catch (error) {
      this.logger.error(`Failed to update sessions: ${error.message}`);
      throw new InternalServerErrorException('Failed to clear session packs');
    }
  }
}
