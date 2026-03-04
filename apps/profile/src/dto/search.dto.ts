import { PaginationDto } from '@app/common/contracts/pagination';
import { IsNotEmpty, IsString } from 'class-validator';

export class SearchPaginationDto extends PaginationDto {
  @IsString()
  @IsNotEmpty()
  query: string;
}
