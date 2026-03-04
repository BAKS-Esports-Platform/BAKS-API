import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class UserExist implements CanActivate {
  constructor(private readonly userRepo: UserRepository) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.body.user_id) {
      throw new ForbiddenException(
        'The resource is inaccessible due to insufficient information',
      );
    }
    let userIds: number[] = [];

    if (request.body.user_id instanceof Array) {
      userIds = request.body.user_id;
    } else if (typeof request.body.user_id === 'number') {
      userIds.push(request.body.user_id);
    } else {
      throw new ForbiddenException('Invalid user_id');
    }
    if (userIds.length === 0) {
      throw new ForbiddenException(
        'The resource is inaccessible due to insufficient information',
      );
    }
    const check_users = await this.userRepo.getUserExict(userIds);
    return check_users;
  }
}
