import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, tap, catchError, of } from 'rxjs';
import {
  SERVER_ADD_EVENT,
  SERVER_DELETE_EVENT,
  SERVER_STATUS_EVENT,
} from '../constants/rpc.constants';
import { ExternalServerActions } from '../contracts/actions.interface';
import { DoneExternalCallback, ExternalServerStatus } from '../contracts/types';
import { CreateExternalServerDto } from '../dto/create-server.dto';
import { SERVER_RMQ_QUEUE } from '../../../../@rpc/constants/rpc.constants';

@Injectable()
export class ServerExternalService implements ExternalServerActions {
  constructor(
    @Inject(SERVER_RMQ_QUEUE)
    private readonly externalServerManager: ClientProxy,
  ) {}

  async server_add(
    payload: CreateExternalServerDto,
    done: DoneExternalCallback,
  ): Promise<void> {
    const data = await firstValueFrom(
      this.externalServerManager.send(SERVER_ADD_EVENT, payload).pipe(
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

  async server_delete(ip: string, done: DoneExternalCallback): Promise<void> {
    const data = await firstValueFrom(
      this.externalServerManager.send(SERVER_DELETE_EVENT, { ip: ip }).pipe(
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

  async server_status(ip: string): Promise<ExternalServerStatus> {
    return await firstValueFrom(
      this.externalServerManager.send(SERVER_STATUS_EVENT, { ip: ip }).pipe(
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
