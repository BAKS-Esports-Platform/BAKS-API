import { IsJsonArrayString } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { TeamRoleEnum } from '../entities/members.entity';

export class TeamsPaginationDto extends PaginationDto {
  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
  })
  @IsOptional()
  search: string;

  @ValidateIf((o) => o.regions != '')
  @IsOptional()
  @IsJsonArrayString({
    message: i18nValidationMessage('validation.IS_JSON_ARRAY_STRING.DEFAULT'),
  })
  regions: string;

  @ValidateIf((o) => o.role != '')
  @IsEnum(TeamRoleEnum, {
    message: i18nValidationMessage('validation.NOT_ENUM_DEFAULT', {
      message: Object.values(TeamRoleEnum).toString(),
    }),
  })
  @IsOptional()
  role: TeamRoleEnum;
}
