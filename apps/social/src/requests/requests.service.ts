import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { RequestRepository } from './repository/request.repository';
import {
  CommunicationRpc,
  MicroservicesBootstrap,
  RequestEntity,
  UserEntity,
} from '@app/common';
import { RequestsStatusEnum } from '@app/common/contracts/requests';
import { PaginationDto } from '@app/common/contracts/pagination';
import { CreateRequestDto } from './dto/create.dto';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { RequestIdentityDto } from './dto/requset-identity.dto';
import { FindRequestDto } from './dto/find-request.dto';

@Injectable()
export class RequestsService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communicationService: ClientProxy,
    private readonly requestRepository: RequestRepository,
  ) {}

  async getRequests(page: PaginationDto, user: UserEntity) {
    return await this.requestRepository.findOpenUserRequests(page, user);
  }

  public async createInviteRequest(data: CreateRequestDto) {
    const request = await this.requestRepository.findOne(
      {
        from: { id: data.from.id },
        to: { id: data.to.id },
        type: data.type,
        status: data.status,
      },
      {
        skipError: true,
      },
    );

    if (request) {
      throw new BadRequestException(
        'Вы уже отправляли такой запрос этому пользователю.',
      );
    }
    console.log(data, 'DD');
    try {
      const _req = await this.requestRepository.create({
        created_at: new Date(),
        from: data.from,
        to: data.to,
        type: data.type,
      });
      this.communicationService.emit(
        CommunicationRpc.Notification.NEW_REQUEST,
        {
          type: 'add',
          request: _req,
        },
      );
      return _req;
    } catch (e) {
      throw new RpcException(new BadRequestException(e.message));
    }
  }

  public async updateStatus(data: RequestIdentityDto) {
    await this.requestRepository.update(
      { id: data.id },
      { status: data.status },
    );
    return { status: true, message: `Status updated: ${data.status}` };
  }

  public async removeRequest(requestId: number) {
    return await this.requestRepository.remove({ id: requestId });
  }

  public async findRequest(data: FindRequestDto): Promise<RequestEntity> {
    return await this.requestRepository.findOne({
      from: { id: data.from },
      to: { id: data.to },
      type: data.type,
      status: data.status,
    });
  }

  public async cancelRequest(data: Omit<RequestIdentityDto, 'status'>) {
    try {
      const _req = await this.requestRepository.update(
        { id: data.id, fromId: data.uid, status: RequestsStatusEnum.open },
        { status: RequestsStatusEnum.cancel },
      );
      this.communicationService.emit(
        CommunicationRpc.Notification.NEW_REQUEST,
        {
          type: 'remove',
          request: _req,
        },
      );
      return { status: true, message: `Request canceled` };
    } catch (e) {
      throw new BadRequestException('Invalid request identity');
    }
  }
}
