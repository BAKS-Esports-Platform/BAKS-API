import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class UserMailExist implements CanActivate {
  constructor(private readonly userRepo: UserRepository) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.email) {
      throw new ForbiddenException(
        'The resource is inaccessible due to insufficient information',
      );
    }
    const check_users = await this.userRepo.findOne(
      { email: request?.email },
      {
        skipError: true,
      },
    );
    return !!check_users;
  }
}
