import { IsBoolean, IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AcceptTeamDto {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_INVITE',
    }),
  })
  @IsBoolean({
    message: i18nValidationMessage('validation.NOT_BOOLEAN', {
      prop: 'validation.TEAM_INVITE',
    }),
  })
  confirm: boolean;
}
