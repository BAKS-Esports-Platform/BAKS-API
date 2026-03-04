import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, tap, catchError, of } from 'rxjs';
import {
  SERVER_ADD_TOKEN_EVENT,
  SERVER_DELETE_TOKEN_EVENT,
} from '../constants/rpc.constants';
import { ExternalServerToken } from '../contracts/actions.interface';
import { ExternalServelTokenResponse } from '../contracts/types';
import { AddExternalToken, RemoveExternalToken } from '../dto/create-token.dto';
import { SERVER_RMQ_QUEUE } from '../../../../@rpc/constants/rpc.constants';

@Injectable()
export class ServerExternalTokenService implements ExternalServerToken {
  constructor(
    @Inject(SERVER_RMQ_QUEUE)
    private readonly externalServerManager: ClientProxy,
  ) {}

  async tokens_add(
    payload: AddExternalToken,
  ): Promise<ExternalServelTokenResponse> {
    return await firstValueFrom(
      this.externalServerManager.send(SERVER_ADD_TOKEN_EVENT, payload).pipe(
        tap((res) => {
          return res;
        }),
        catchError((err) => {
          return of(err);
        }),
      ),
    );
  }

  async token_delete(
    payload: RemoveExternalToken,
  ): Promise<ExternalServelTokenResponse> {
    return await firstValueFrom(
      this.externalServerManager.send(SERVER_DELETE_TOKEN_EVENT, payload).pipe(
        tap((res) => {
          return res;
        }),
        catchError((err) => {
          return of(err);
        }),
      ),
    );
  }
}
