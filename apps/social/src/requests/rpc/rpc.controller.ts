import { RequestsStatusEnum } from '@app/common/contracts/requests';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FindMultipleRequestDto } from '../dto/find-multiple-request.dto';
import { RequestIdentityDto } from '../dto/requset-identity.dto';
import { RpcService } from './rpc.service';

@Controller()
export class RpcController {
  constructor(private readonly requestsService: RpcService) {}

  @MessagePattern('get_many_request')
  async getManyRequest(@Payload() data: FindMultipleRequestDto) {
    return await this.requestsService.find_multiple_request(data);
  }

  @MessagePattern('has_requests')
  async hasRequests(@Payload() data: Pick<RequestIdentityDto, 'id'>) {
    return await this.requestsService.has_user_request(
      +data.id,
      RequestsStatusEnum.open,
    );
  }
}
