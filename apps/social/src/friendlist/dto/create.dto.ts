import { UserEntity } from '@app/common';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRequestDto {
  @IsNotEmpty()
  from: UserEntity;

  @IsNotEmpty()
  to: UserEntity;

  @IsEnum(RequestsEnum)
  @IsOptional()
  type: RequestsEnum = RequestsEnum.friend_invite;

  @IsEnum(RequestsStatusEnum)
  @IsOptional()
  status: RequestsStatusEnum = RequestsStatusEnum.open;
}
