import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, tap, catchError, of } from 'rxjs';
import {
  GAME_SERVER_WHITELIST_ADD,
  GAME_SERVER_WHITELIST_DELETE,
} from '../constants/rpc.constants';
import { ExternalServerGlobalSteamIdWhitelist } from '../contracts/actions.interface';
import { DoneExternalCallback } from '../contracts/types';
import { CreateExternalWhitelistDto } from '../dto/create-whitelist.dto';
import { SERVER_RMQ_QUEUE } from '../../../../@rpc/constants/rpc.constants';

@Injectable()
export class ServerExternalWhitelistService
  implements ExternalServerGlobalSteamIdWhitelist
{
  constructor(
    @Inject(SERVER_RMQ_QUEUE)
    private readonly externalServerManager: ClientProxy,
  ) {}

  async whitelist_add(
    payload: CreateExternalWhitelistDto,
    done: DoneExternalCallback,
  ) {
    const data = await firstValueFrom(
      this.externalServerManager.send(GAME_SERVER_WHITELIST_ADD, payload).pipe(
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

  async whitelist_delete(
    payload: CreateExternalWhitelistDto,
    done: DoneExternalCallback,
  ) {
    const data = await firstValueFrom(
      this.externalServerManager
        .send(GAME_SERVER_WHITELIST_DELETE, payload)
        .pipe(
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
