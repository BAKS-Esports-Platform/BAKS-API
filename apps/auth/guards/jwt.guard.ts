import { UnauthorizedException } from '@nestjs/common';
import { JsonWebTokenError } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import { AuthGuard } from '@nestjs/passport';

export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, info: any, context: any, status: any) {
    if (info instanceof JsonWebTokenError) {
      if (context.contextType === 'rpc') {
        throw new RpcException(new UnauthorizedException());
      }
      throw new UnauthorizedException();
    }

    return super.handleRequest(err, user, info, context, status);
  }
}
