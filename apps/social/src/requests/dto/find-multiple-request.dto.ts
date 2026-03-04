import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';

export class FindMultipleRequestDto {
  @IsEnum(RequestsEnum)
  @IsOptional()
  type: RequestsEnum = RequestsEnum.friend_invite;

  @IsEnum(RequestsEnum)
  @IsOptional()
  status: RequestsStatusEnum = RequestsStatusEnum.open;

  @IsNumber()
  uid: number;
}
