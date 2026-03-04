import { Json, SupportLanguages } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class NewsArticlePagination extends PaginationDto {
  @Json(['category.slug', 'games.slug'])
  @IsOptional()
  declare filter: Record<string, string>;

  @ValidateIf((o) => o.dateFrom != '')
  @IsDateString()
  @IsOptional()
  dateFrom: string;

  @ValidateIf((o) => o.search != '')
  @IsString()
  @IsOptional()
  search: string;

  @ValidateIf((o) => o.dateTo != '')
  @IsDateString()
  @IsOptional()
  dateTo: string;

  @ValidateIf((o) => o.lang != '')
  @IsEnum(SupportLanguages)
  @IsOptional()
  lang: SupportLanguages;
}
