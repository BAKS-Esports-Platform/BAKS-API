import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Observable, catchError, map } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class UserExistGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly userClient: ClientProxy,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const user_id = request?.body.user_id ?? +request?.params?.user_id;
    if (!user || !user_id) {
      throw new ForbiddenException('Identity not found.');
    }
    return this.userClient
      .send('check_user_exist', {
        body: { user_id: user_id },
        user: user,
        rpc: true,
      })
      .pipe(
        map(() => {
          return true;
        }),
        catchError((err) => {
          throw new ForbiddenException(err.response);
        }),
      );
  }
}
