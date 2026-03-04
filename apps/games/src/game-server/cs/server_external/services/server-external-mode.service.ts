import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, tap, catchError, of } from 'rxjs';
import {
  GAME_CONFIG_ADD_EVENT,
  GAME_CONFIG_GET_EVENT,
  GAME_CONFIG_DELETE_EVENT,
} from '../constants/rpc.constants';
import { ExternalServerConfig } from '../contracts/actions.interface';
import {
  DoneExternalCallback,
  ExternalServerConfigStatus,
} from '../contracts/types';
import { CreateExternalConfigDto } from '../dto/create-config.dto';
import { SERVER_RMQ_QUEUE } from '../../../../@rpc/constants/rpc.constants';

@Injectable()
export class ServerExternalConfigService implements ExternalServerConfig {
  constructor(
    @Inject(SERVER_RMQ_QUEUE)
    private readonly externalServerManager: ClientProxy,
  ) {}

  async game_config_add(
    payload: CreateExternalConfigDto,
    done: DoneExternalCallback,
  ): Promise<void> {
    const data = await firstValueFrom(
      this.externalServerManager.send(GAME_CONFIG_ADD_EVENT, payload).pipe(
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

  async game_config_get(type: string): Promise<ExternalServerConfigStatus> {
    return await firstValueFrom(
      this.externalServerManager
        .send(GAME_CONFIG_GET_EVENT, { type: type })
        .pipe(
          tap((res) => {
            return res;
          }),
          catchError((err) => {
            return of(err);
          }),
        ),
    );
  }

  async game_config_delete(
    type: string,
    done: DoneExternalCallback,
  ): Promise<void> {
    const data = await firstValueFrom(
      this.externalServerManager
        .send(GAME_CONFIG_DELETE_EVENT, { type: type })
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
