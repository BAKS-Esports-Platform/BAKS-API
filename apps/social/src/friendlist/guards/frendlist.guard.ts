import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { FriendlistRepository } from '../../repository/friendlist.repository';

@Injectable()
export class FriendlistGuard implements CanActivate {
  constructor(private readonly friendlist: FriendlistRepository) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.body.user_id || !request?.user) {
      throw new ForbiddenException('Identity not found.');
    }
    const check_friend = await this.friendlist.findByFollowingIdAndFollowerId(
      +request.user.id,
      +request.body.user_id,
    );
    if (check_friend) {
      return true;
    }
    if (request?.rpc) {
      throw new RpcException(new ForbiddenException('You should be friends.'));
    }
    throw new ForbiddenException('You should be friends.');
  }
}
