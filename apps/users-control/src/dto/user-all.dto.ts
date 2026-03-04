import { PaginationDto } from '@app/common/contracts/pagination';
import { IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserFindAllDto extends PaginationDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.SEARCH_USER',
    }),
  })
  @IsOptional()
  search: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.ORDERBY',
    }),
  })
  orderBy: string;
}
