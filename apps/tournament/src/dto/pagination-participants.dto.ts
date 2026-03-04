import { PaginationDto } from '@app/common/contracts/pagination';
import { IsOptional, IsString, ValidateIf } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class PartPaginationDto extends PaginationDto {
  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  search?: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  slug?: string;
}
