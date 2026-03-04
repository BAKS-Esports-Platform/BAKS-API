import { UserEntity } from '@app/common';
import { PartialType } from '@nestjs/mapped-types';
import { Allow, IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { InviteRoleEnum, TeamRoleEnum } from '../entities/members.entity';
import { CreateTeamDto } from './create-team.dto';

export enum TeamStorage {
  team_avatar = 'team-avatar',
  team_header = 'team-header',
}

export enum manageOp {
  kick = 'kick',
  change_role = 'change-role',
  change_leader = 'change-leader',
}
export class TeamManage {
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.USER_ID',
    }),
  })
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.USER_ID',
    }),
  })
  user_id: number;

  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TEAM_OPERATION',
    }),
  })
  @IsEnum(manageOp, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(manageOp).toString(),
      prop: 'validation.TEAM_OPERATION',
    }),
  })
  operation: manageOp;

  @IsOptional()
  @IsEnum(InviteRoleEnum, {
    message: i18nValidationMessage('validation.NOT_ENUM', {
      message: Object.values(InviteRoleEnum).toString(),
      prop: 'validation.TEAM_ROLE',
    }),
  })
  role?: TeamRoleEnum;

  @Allow()
  author: UserEntity;
}
export class UpdateTeamDto extends PartialType(CreateTeamDto) {
  // @IsOptional()
  // @IsBoolean({
  //   message: i18nValidationMessage('validation.NOT_BOOLEAN', {
  //     prop: 'validation.SEARCH_TEAM',
  //   }),
  // })
  // on_search: boolean;
  // @IsOptional()
  // @IsString({
  //   message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
  //     prop: 'validation.SEARCH_TEAM_DESC',
  //
  //   }),
  // })
  // search_description: string;
  // @IsOptional()
  // @IsString({
  //   message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
  //     prop: 'validation.SEARCH_TEAM_TEXT',
  //
  //   }),
  // })
  // search_text: string;
}
