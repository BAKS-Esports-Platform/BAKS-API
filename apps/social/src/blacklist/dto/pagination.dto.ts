import { Json } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { IsOptional } from 'class-validator';

export class BlacklistPagination extends PaginationDto {
  @Json(['nickname'])
  @IsOptional()
  declare filter: any;
}
