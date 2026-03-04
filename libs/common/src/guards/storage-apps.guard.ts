import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MicroApp } from '../data-types';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class StorageAppsGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.TOURNAMENT_SERVICE)
    private readonly tournamentClient: ClientProxy,
  ) {}

  canActivate(context: ExecutionContext): Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const app = request.params?.app;

    if (!user || !app) {
      throw new ForbiddenException('Identity not found');
    }

    let client: ClientProxy;
    let checkAction: string;

    switch (app) {
      case MicroApp.teams:
        client = this.teamClient;
        checkAction = 'check_user_team';
        break;
      case MicroApp.tournaments:
        client = this.tournamentClient;
        checkAction = 'check_tournament_admin';
        break;
      default:
        throw new ForbiddenException('Wrong params');
    }

    return client
      .send(checkAction, {
        params: request.params,
        user: user,
        rpc: true,
      })
      .pipe(
        map(() => true),
        catchError((error) => {
          throw new ForbiddenException(error.message);
        }),
      );
  }
}
