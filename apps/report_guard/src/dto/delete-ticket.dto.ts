import { ArrayNotEmpty, IsArray, IsNumber } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class DeleteTicketsDto {
  @IsNumber(
    { allowInfinity: false, allowNaN: false },
    {
      each: true,
      message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
        prop: 'validation.TICKET',
      }),
    },
  )
  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.TICKET',
    }),
  })
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.ARRAY_NOT_EMPTY'),
  })
  tickets?: number[];
}
