import { Controller, Post } from '@nestjs/common';
import { PackRedisService } from '../../@redis/pack.service';
import { GameReadyService } from '../services/games/ready.game';

@Controller('queue')
export class QueueController {
  constructor(
    private readonly gamesService: GameReadyService,
    private readonly packRedis: PackRedisService,
  ) {}

  @Post('fake-ready')
  async start_game() {
    const pack = await this.packRedis.getPack('26');
    pack.set_all_decline();
    await this.packRedis.updatePack(pack.data);
    return await this.gamesService.ready(pack);
  }
}
