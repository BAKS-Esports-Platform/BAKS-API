import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { UserEntity } from '../models/user.entity';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserEntity =>
    getCurrentUserByContext(context),
);

const getCurrentUserByContext = (context: ExecutionContext) => {
  const user = context.switchToHttp().getRequest().user;
  if (user) {
    delete user.password;
  }
  return user;
};
