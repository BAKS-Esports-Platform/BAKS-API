import { Json } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { OrgStatus } from '../entities/tournament-org.entity';
export class OrgSetsPagination extends PaginationDto {
  @IsOptional()
  @ValidateIf((o) => o.status != '')
  @IsEnum(OrgStatus, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      prop: 'validation.ABSTRACT_STATUS_DTO',
      message: Object.values(OrgStatus).toString(),
    }),
  })
  status?: OrgStatus;

  @IsOptional()
  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  search?: string;

  @IsOptional()
  @Json(
    ['name', 'slug', 'status'],
    [
      {
        type: 'enum',
        key: 'status',
        enum: OrgStatus,
      },
    ],
  )
  declare filter: any;
}

export class OrgAdminPag extends PaginationDto {
  @IsOptional()
  @Json(
    ['name', 'slug', 'status'],
    [
      {
        type: 'enum',
        key: 'status',
        enum: OrgStatus,
      },
    ],
  )
  declare filter: any;

  @IsOptional()
  @ValidateIf((o) => o.search != '')
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  search?: string;
}
