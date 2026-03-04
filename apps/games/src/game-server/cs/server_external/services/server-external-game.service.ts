import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { tap, catchError, of, firstValueFrom } from 'rxjs';
import {
  GAME_SERVER_RUN_EVENT,
  GAME_SERVER_STOP_EVENT,
} from '../constants/rpc.constants';
import { ExternalGameServerActions } from '../contracts/actions.interface';
import {
  DoneExternalGameStartCallback,
  DoneExternalGameStopCallback,
} from '../contracts/types';
import { RunGameDto, StopGameDto } from '../dto/create-game.dto';
import { RunGameServerCompetitiveDto } from '../../api/game-server/dto/run-competitive.dto';
import { SERVER_RMQ_QUEUE } from '../../../../@rpc/constants/rpc.constants';

@Injectable()
export class ServerExternalGameService implements ExternalGameServerActions {
  constructor(
    @Inject(SERVER_RMQ_QUEUE)
    private readonly externalServerManager: ClientProxy,
  ) {}

  async game_server_run(
    payload: RunGameDto | RunGameServerCompetitiveDto,
    done: DoneExternalGameStartCallback,
  ) {
    const data = await firstValueFrom(
      this.externalServerManager.send(GAME_SERVER_RUN_EVENT, payload).pipe(
        tap((res) => {
          return res;
        }),
        catchError((err) => {
          return of(err);
        }),
      ),
    );
    return done(data);
  }

  async game_server_stop(
    payload: StopGameDto,
    done: DoneExternalGameStopCallback,
  ) {
    const data = await firstValueFrom(
      this.externalServerManager.send(GAME_SERVER_STOP_EVENT, payload).pipe(
        tap((res) => {
          return res;
        }),
        catchError((err) => {
          return of(err);
        }),
      ),
    );
    return done(data);
  }
}
