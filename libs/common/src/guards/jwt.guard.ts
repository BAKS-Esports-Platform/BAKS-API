import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable, catchError, tap } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly authClient: ClientProxy,
  ) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const auth_beared = context
      .switchToHttp()
      .getRequest()
      .headers?.authorization?.split(' ')[1];

    const jwt =
      context.switchToHttp().getRequest().cookies?.Authentication ||
      auth_beared;
    if (!jwt) {
      throw new UnauthorizedException();
    }
    return this.authClient
      .send('authenticate', {
        Authentication: jwt,
      })
      .pipe(
        tap((res) => {
          context.switchToHttp().getRequest().user = res;
        }),
        catchError((e) => {
          console.log(e);
          throw new UnauthorizedException();
        }),
      );
  }
}
