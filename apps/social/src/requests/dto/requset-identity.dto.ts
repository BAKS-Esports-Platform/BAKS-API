import { RequestsStatusEnum } from '@app/common/contracts/requests';
import { IsEnum, IsNumber } from 'class-validator';

export class RequestIdentityDto {
  @IsNumber()
  id: number;

  @IsEnum(RequestsStatusEnum)
  status: RequestsStatusEnum;

  uid?: number;
}
