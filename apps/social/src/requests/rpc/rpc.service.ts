import { Injectable } from '@nestjs/common';
import { RequestsStatusEnum } from '@app/common/contracts/requests';
import { FindMultipleRequestDto } from '../dto/find-multiple-request.dto';
import { RequestRepository } from '../repository/request.repository';

@Injectable()
export class RpcService {
  constructor(private readonly requestRepository: RequestRepository) {}

  async find_multiple_request(data: FindMultipleRequestDto) {
    return await this.requestRepository.findMultipleRequest(data);
  }

  async has_user_request(id: number, status: RequestsStatusEnum) {
    return await this.requestRepository.checkRequestsGroup(id, status);
  }
}
