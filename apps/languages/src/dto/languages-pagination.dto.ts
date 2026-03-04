import { PaginationDto } from '@app/common/contracts/pagination';
import { IsOptional, ValidateIf, IsString, IsEnum } from 'class-validator';
import { KeyStatus } from '../entities/languages.entity';

export class LanguagePaginationDto extends PaginationDto {
  @ValidateIf((o) => o.key != '')
  @IsString()
  @IsOptional()
  key: string;

  @ValidateIf((o) => o.search != '')
  @IsString()
  @IsOptional()
  search: string;

  @ValidateIf((o) => o.status != '')
  @IsEnum(KeyStatus)
  @IsOptional()
  status: KeyStatus;
}
