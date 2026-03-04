import { IsDateString, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class DateRangeFilterDto {
  @IsOptional()
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.NOT_DATE_STRING.TRANSLATED', {
        prop: 'validation.DATE_FROM',
      }),
    },
  )
  dateFrom?: string;

  @IsOptional()
  @IsDateString(
    {},
    {
      message: i18nValidationMessage('validation.NOT_DATE_STRING.TRANSLATED', {
        prop: 'validation.DATE_TO',
      }),
    },
  )
  dateTo?: string;
}
