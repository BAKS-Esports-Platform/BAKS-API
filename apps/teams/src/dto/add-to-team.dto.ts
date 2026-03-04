import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { InviteRoleEnum, TeamRoleEnum } from '../entities/members.entity';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AddToTeamDto {
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.USER_ID',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_DUTY_FORMAT',
    }),
  })
  user_id: number;

  @IsEnum(InviteRoleEnum, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(InviteRoleEnum).toString(),
      prop: 'validation.TEAM_ROLE',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_ROLE',
    }),
  })
  role: TeamRoleEnum;
}
export class FindTeam {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  slug: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.DEFAULT', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
  })
  user_id: number;
}
