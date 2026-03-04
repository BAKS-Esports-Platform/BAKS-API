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
import { ESessionStatus } from '@ws/session/dto/session.dto';
import { EGamePackStatus } from '@app/common';
import { GamePackDto } from '../../../../../game/dto/pack/pack.dto';

@Injectable()
export class ValidationPackCancelHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationPackCancelHandler.name);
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

    const { sessions } = context.result;
    const pack = await this.getAndValidatePack(sessions);

    if (!pack) {
      await this.clearSessionPacks(sessions);
      this.logger.debug(`You are not in queue`);
      throw new BadRequestException('You are not in queue');
    }

    const restrictedStatuses = new Set([
      EGamePackStatus.debate,
      EGamePackStatus.ready,
    ]);
    if (restrictedStatuses.has(pack.data.status)) {
      throw new BadRequestException('Cant cancel started game');
    }
    return context;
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

    sessions.forEach((session) => {
      session.data.pack = '';
      session.data.status = ESessionStatus.free;
    });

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
