import { Json } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { RequestsStatusEnum } from '@app/common/contracts/requests';

export class RequestPaginationDto extends PaginationDto {
  @Json(
    ['status'],
    [
      {
        type: 'enum',
        key: 'status',
        enum: RequestsStatusEnum,
      },
    ],
  )
  declare filter: any;
}
