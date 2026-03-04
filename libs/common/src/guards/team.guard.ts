import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Observable, catchError, map } from 'rxjs';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class TeamExistGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Identity not found');
    }
    return this.teamClient
      .send('check_user_team', {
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
