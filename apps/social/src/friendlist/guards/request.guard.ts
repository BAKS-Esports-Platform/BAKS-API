import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';
import { RequestsService } from '../../requests/requests.service';

@Injectable()
export class RequestGuard implements CanActivate {
  constructor(private readonly requestService: RequestsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request?.body.user_id || !request?.user) {
      throw new ForbiddenException('Identity not found.');
    }
    try {
      const requests = await this.requestService.findRequest({
        from: request.body.user_id,
        to: request.user.id,
        type: RequestsEnum.friend_invite,
        status: RequestsStatusEnum.open,
      });
      if (!requests) {
        throw new BadRequestException('Nothing to accept or decline.');
      }
      request.body.request_id = requests.id;
      return !!requests;
    } catch (e) {
      throw new BadRequestException('Nothing to accept or decline.');
    }
  }
}
