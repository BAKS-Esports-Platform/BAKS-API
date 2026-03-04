import { Json } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { IsOptional } from 'class-validator';

export class PromotionPaginationDto extends PaginationDto {
  @Json(['route_path', 'status'])
  @IsOptional()
  declare filter: any;
}
