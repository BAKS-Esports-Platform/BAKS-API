import { AbstractRepository, RequestEntity, UserEntity } from '@app/common';
import {
  DataDto,
  DataMetaDto,
  PaginationDto,
} from '@app/common/contracts/pagination';
import { Injectable, Logger } from '@nestjs/common';
import { FindMultipleRequestDto } from '../dto/find-multiple-request.dto';
import { RequestsStatusEnum } from '@app/common/contracts/requests';

@Injectable()
export class RequestRepository extends AbstractRepository<RequestEntity>(
  RequestEntity,
) {
  protected readonly logger = new Logger(RequestRepository.name);

  async findOpenUserRequests(
    pagination: PaginationDto,
    user: UserEntity,
  ): Promise<DataDto<RequestEntity>> {
    const requests = this.repository
      .createQueryBuilder('requests')
      .leftJoinAndSelect('requests.to', 'user')
      .leftJoinAndSelect('requests.from', 'from')
      .where('requests.status = :status', { status: RequestsStatusEnum.open })
      .andWhere('(user.id = :id OR from.id = :fid)', {
        id: user.id,
        fid: user.id,
      })
      .orderBy('requests.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);
    const itemCount = await requests.getCount();
    const { entities } = await requests.getRawAndEntities();
    const requestsMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<RequestEntity>(entities, requestsMetaDto);
  }

  async findMultipleRequest(
    _request: FindMultipleRequestDto,
  ): Promise<RequestEntity[]> {
    return this.repository
      .createQueryBuilder('request')
      .where('request.type = :type', { type: _request.type })
      .andWhere('request.status = :status', { status: _request.status })
      .andWhere('request.fromId = :fid', { fid: _request.uid })
      .orderBy('request.created_at', 'DESC')
      .limit(100)
      .getMany();
  }

  async checkRequestsGroup(user_id: number, status: RequestsStatusEnum) {
    return await this.repository
      .createQueryBuilder('req')
      .select(['req.type as type', 'COUNT(req.id)'])
      .where('req.toId = :id', { id: user_id })
      .andWhere('req.status = :status', { status: status })
      .groupBy('req.type')
      .getRawMany();
  }
}
