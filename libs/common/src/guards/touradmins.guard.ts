import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Observable, catchError, map } from 'rxjs';
import { TOURNAMENT_SERVICE } from '../constants';

@Injectable()
export class TourAdminGuard implements CanActivate {
  constructor(
    @Inject(TOURNAMENT_SERVICE) private readonly tournamentClient: ClientProxy,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Identity not found.');
    }
    return this.tournamentClient
      .send('check_tournament_admin', {
        params: request.params,
        user: user,
        rpc: true,
      })
      .pipe(
        map((res) => {
          return true;
        }),
        catchError((error) => {
          throw new ForbiddenException(error.message);
        }),
      );
  }
}
