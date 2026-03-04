import { Injectable } from '@nestjs/common';
import { CancelGameService } from './services/games/cancel.game';
import { UserEntity } from '@app/common';
import { GameValidationService } from './services/games/validation/validation.service';
import { GroupGameService } from './services/games/start.game';

@Injectable()
export class GamesActionService {
  constructor(
    private readonly groupService: GroupGameService,
    private readonly cancelService: CancelGameService,
    private readonly validationService: GameValidationService,
  ) {}

  async startGame(user: UserEntity) {
    console.log('USER');
    console.dir(user, { depth: 9 });
    const validationContext = await this.validationService.validateGame(user, [
      'inQueue',
      'steamExist',
      'lobbyExist',
      'validatePack',
    ]);
    console.log('validationContext');
    console.dir(validationContext, { depth: 9 });
    return await this.groupService.addGroupSession(validationContext);
  }

  async cancelGameSearch(user: UserEntity) {
    const validationContext = await this.validationService.validateGame(user, [
      'inQueueReversed',
      'lobbyCancel',
      'packCancel',
    ]);
    return await this.groupService.cancelGroupSession(validationContext);
  }

  async cancelGameByPack(packId: string): Promise<boolean> {
    return await this.cancelService.cancelGameByPack(packId);
  }
}
