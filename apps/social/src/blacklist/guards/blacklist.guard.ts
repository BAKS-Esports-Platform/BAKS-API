import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  mixin,
} from '@nestjs/common';
import { BlacklistRepository } from '../../repository/blacklist.repository';
import { UserEntity } from '@app/common';
import { RpcException } from '@nestjs/microservices';

export enum BlacklistCheckType {
  cross = 'cross',
  single = 'single',
}

export const BlacklistGuard = (type: BlacklistCheckType) => {
  class BlacklistGuardMixin implements CanActivate {
    @Inject() public readonly blacklistRepository: BlacklistRepository;
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      if (!request?.body.user_id || !request?.user) {
        throw new ForbiddenException('Identity not found.');
      }

      switch (type) {
        case BlacklistCheckType.cross:
          const cross_res = await this.checkCross(request.user, {
            id: request.body.user_id,
          });
          if (request?.rpc && !cross_res) {
            throw new RpcException(
              new ForbiddenException('You cannot interact with this user.'),
            );
          }
          if (!cross_res) {
            throw new ForbiddenException('You cannot interact with this user.');
          }
          return cross_res;
        case BlacklistCheckType.single:
          const single_res = await this.checkSingle(request.user, {
            id: request.body.user_id,
          });
          if (request?.rpc && !single_res) {
            throw new RpcException(
              new ForbiddenException('You cannot interact with this user.'),
            );
          }
          if (!single_res) {
            throw new ForbiddenException('You cannot interact with this user.');
          }
          return single_res;
      }
    }

    async checkCross(
      user: UserEntity,
      person: { id: number },
    ): Promise<boolean> {
      const check = await this.blacklistRepository.crossBlacklistCheck(user, {
        id: person.id,
      });
      if (check) {
        return false;
      }
      return true;
    }

    async checkSingle(
      user: UserEntity,
      person: { id: number },
    ): Promise<boolean> {
      const check = await this.blacklistRepository.singleBlacklistCheck(user, {
        id: person.id,
      });
      if (check) {
        return false;
      }
      return true;
    }
  }

  const guard = mixin(BlacklistGuardMixin);
  return guard;
};
