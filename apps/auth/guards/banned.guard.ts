import { UserEntity } from '@app/common';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class BannedGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const ctx = context.switchToHttp().getRequest();
    const user: UserEntity = ctx.user;

    if (user.is_banned) {
      throw new ForbiddenException();
    }
    return true;
  }
}
