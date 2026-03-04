import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Observable, catchError, map, throwError } from 'rxjs';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class FriendlistGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.SOCIAL_SERVICE)
    private readonly socialClient: ClientProxy,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const user_id = request?.body.user_id ?? +request.params?.user_id;
    if (!user || !user_id) {
      throw new ForbiddenException('Identity not found.');
    }
    return this.socialClient
      .send('check_friendlist', {
        body: { user_id: user_id },
        user: user,
        rpc: true,
      })
      .pipe(
        map((res) => {
          return true;
        }),
        catchError((error) =>
          throwError(() => new RpcException(error.response)),
        ),
      );
  }
}
