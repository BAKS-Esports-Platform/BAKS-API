import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';

export class FindRequestDto {
  @IsNumber()
  from: number;

  @IsNumber()
  to: number;

  @IsEnum(RequestsEnum)
  @IsOptional()
  type: RequestsEnum = RequestsEnum.friend_invite;

  @IsEnum(RequestsStatusEnum)
  @IsOptional()
  status: RequestsStatusEnum = RequestsStatusEnum.open;
}
