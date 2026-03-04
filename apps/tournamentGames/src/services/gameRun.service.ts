import { GAMES_SERVICE } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { StartTournamentGameDto } from '../dto/tournamenData.dto';

export type GameServerRes<T> = { status: boolean; payload: T };

@Injectable()
export class GameRunService {
  constructor(
    @Inject(GAMES_SERVICE) private readonly gameService: ClientProxy,
  ) {}

  async run(
    data: StartTournamentGameDto,
  ): Promise<{ pack: string; status: string }> {
    const resRx = this.gameService.send('games:start_tournament_game', data);

    return lastValueFrom(resRx).catch((err) => err);
  }
}
